# GameVerse GraphQL

Catálogo de videojuegos que demuestra GraphQL fullstack con Next.js. El cliente pide exactamente los campos que necesita, no más.

---
# Integrantes

1. Davel Reymundo Gobea    
2. Humberto Alejandro Lizana Ventura
3. Dante Tarraga Usca

---

## Cómo funciona GraphQL en este proyecto

### El problema que resuelve

Con REST recibes todo el objeto. Con GraphQL pides solo lo que necesitas:

```graphql
# REST → siempre devuelve todo
GET /api/games

# GraphQL → solo estos 4 campos viajan por la red
query {
  games {
    id
    name
    rating
    backgroundImage
  }
}
```

### Flujo de una petición

```
Componente React (useQuery)
    ↓
Apollo Client → POST /api/graphql → GraphQL Yoga
                                         ↓
                                    Resolvers + Prisma
                                         ↓
                                    SQLite (dev.db)
                                         ↓
                              ← JSON con solo los campos pedidos
```

### ¿Qué hace cada pieza?

**Apollo Client** (lado cliente)
- Ejecuta queries/mutations desde componentes React con `useQuery` y `useMutation`
- Cachea respuestas en memoria para evitar peticiones repetidas
- Maneja estados de loading/error automáticamente

**POST /api/graphql** (endpoint)
- Route Handler de Next.js que recibe las peticiones GraphQL
- Acepta queries en el body como JSON: `{ query: "...", variables: {...} }`
- Sirve tanto para GET (GraphiQL IDE) como POST (queries reales)

**GraphQL Yoga** (servidor)
- Servidor GraphQL que parsea y valida las queries
- Ejecuta los resolvers correspondientes según el schema
- Devuelve solo los campos que el cliente pidió

---

## Ejemplos reales del código

### 1. Schema GraphQL — `app/api/graphql/route.ts`

Define los tipos y operaciones disponibles:

```graphql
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

type Query {
  games: [Game!]!         # lista completa
  game(id: ID!): Game     # un juego por ID
}

type Mutation {
  toggleFavorite(id: ID!): Game!
}
```

### 2. Resolvers — `app/api/graphql/route.ts`

Implementan cómo obtener cada campo:

```ts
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
```

### 3. Query simple — `app/page.tsx`

La lista principal pide solo 5 campos. El servidor nunca envía géneros ni plataformas:

```tsx
const GET_GAMES = gql`
  query GetGames {
    games {
      id
      name
      rating
      backgroundImage
      favorite
    }
  }
`;

export default function Home() {
  const { loading, error, data } = useQuery<{ games: Game[] }>(GET_GAMES);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error.message} />;

  const games = data?.games ?? [];
  // games[0] → featured, games.slice(1) → grid
}
```

### 4. Query con variables + Mutation — `app/games/[id]/page.tsx`

El detalle pide campos extra (`genres`, `platforms`) y permite marcar favorito:

```tsx
const GET_GAME = gql`
  query GetGame($id: ID!) {
    game(id: $id) {
      id
      name
      released
      rating
      backgroundImage
      favorite
      genres { name }
      platforms { name }
    }
  }
`;

const TOGGLE_FAVORITE = gql`
  mutation ToggleFavorite($id: ID!) {
    toggleFavorite(id: $id) {
      id
      favorite
    }
  }
`;

export default function GameDetail() {
  const { id } = useParams() as { id: string };

  const { data, loading, error } = useQuery<{ game: Game }>(GET_GAME, {
    variables: { id },
  });

  const [toggleFavorite, { loading: toggling }] = useMutation(TOGGLE_FAVORITE);

  const handleToggle = () => {
    toggleFavorite({ variables: { id: data!.game.id } });
  };
}
```

### 5. Apollo Client — `app/providers.tsx`

Configura el cliente una sola vez:

```tsx
'use client';

import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { useMemo } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const client = useMemo(
    () =>
      new ApolloClient({
        cache: new InMemoryCache(),
        link: new HttpLink({ uri: '/api/graphql' }),
      }),
    []
  );
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
```

---

## Query vs Mutation

| | Query | Mutation |
|---|---|---|
| **Cuándo usar** | Leer datos | Modificar datos |
| **Hook** | `useQuery` | `useMutation` |
| **Se ejecuta** | Al montar el componente | Al llamar la función manualmente |
| **Ejemplo** | `games`, `game(id)` | `toggleFavorite(id)` |

```graphql
# Query: se lanza automáticamente
query GetGames {
  games { id name rating }
}

# Mutation: se lanza al hacer clic
mutation ToggleFavorite($id: ID!) {
  toggleFavorite(id: $id) {
    id
    favorite
  }
}
```

---

## Instalación

```bash
pnpm install
pnpm prisma generate
pnpm prisma db push
pnpm db:seed
pnpm dev
```

- App: `http://localhost:3000`
- GraphiQL IDE: `http://localhost:3000/api/graphql`
