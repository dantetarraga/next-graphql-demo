import { createYoga, createSchema } from 'graphql-yoga';
import { prisma } from '@/lib/prisma';

const typeDefs = /* GraphQL */ `
  type Game {
    id: ID!
    name: String!
    released: String
    rating: Float!
    backgroundImage: String
    favorite: Boolean!
    genres: [Genre!]!
    platforms: [Platform!]!
  }

  type Genre {
    id: ID!
    name: String!
  }

  type Platform {
    id: ID!
    name: String!
  }

  type Query {
    games: [Game!]!
    game(id: ID!): Game
  }

  type Mutation {
    toggleFavorite(id: ID!): Game!
  }
`;

const resolvers = {
  Query: {
    games: () =>
      prisma.game.findMany({
        include: { genres: true, platforms: true },
        orderBy: { rating: 'desc' },
      }),
    game: (_: unknown, { id }: { id: string }) =>
      prisma.game.findUnique({
        where: { id: parseInt(id) },
        include: { genres: true, platforms: true },
      }),
  },
  Mutation: {
    toggleFavorite: async (_: unknown, { id }: { id: string }) => {
      const game = await prisma.game.findUnique({ where: { id: parseInt(id) } });
      if (!game) throw new Error(`Game with id ${id} not found`);
      return prisma.game.update({
        where: { id: parseInt(id) },
        data: { favorite: !game.favorite },
        include: { genres: true, platforms: true },
      });
    },
  },
};

const { handleRequest } = createYoga({
  schema: createSchema({ typeDefs, resolvers }),
  graphqlEndpoint: '/api/graphql',
  fetchAPI: { Request, Response },
});

export { handleRequest as GET, handleRequest as POST, handleRequest as OPTIONS };
