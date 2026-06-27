import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import "dotenv/config";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

const RAWG_API_KEY = process.env.RAWG_API_KEY;
const RAWG_BASE_URL = "https://api.rawg.io/api";

async function main() {
  if (!RAWG_API_KEY) {
    console.log("⚠️  RAWG_API_KEY no configurada. Usando datos de ejemplo...");
    await seedMockData();
    return;
  }

  console.log("🎮 Obteniendo juegos desde RAWG API...");

  const response = await fetch(
    `${RAWG_BASE_URL}/games?key=${RAWG_API_KEY}&page_size=50&ordering=-rating`
  );

  if (!response.ok) {
    throw new Error(`Error en RAWG API: ${response.status}`);
  }

  const data = await response.json();
  const games = data.results;

  console.log(`📦 Procesando ${games.length} juegos...`);

  for (const game of games) {
    const genres = game.genres.map((g: { name: string }) => g.name);
    const platforms = game.platforms.map((p: { platform: { name: string } }) => p.platform.name);

    await prisma.game.create({
      data: {
        name: game.name,
        released: game.released,
        rating: game.rating,
        backgroundImage: game.background_image,
        favorite: false,
        genres: {
          connectOrCreate: genres.map((name: string) => ({
            where: { name },
            create: { name },
          })),
        },
        platforms: {
          connectOrCreate: platforms.map((name: string) => ({
            where: { name },
            create: { name },
          })),
        },
      },
    });
  }

  console.log(`✅ ${games.length} juegos guardados en la base de datos`);
}

async function seedMockData() {
  const mockGames = [
    {
      name: "The Witcher 3: Wild Hunt",
      released: "2015-05-19",
      rating: 4.8,
      backgroundImage: "https://media.rawg.io/media/games/618/618c2031a07bbff6b4f611f10b6bcdbc.jpg",
      genres: ["RPG", "Adventure"],
      platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch"],
    },
    {
      name: "Red Dead Redemption 2",
      released: "2018-10-26",
      rating: 4.9,
      backgroundImage: "https://media.rawg.io/media/games/511/5118aff5091cb3efec399c808f8c598f.jpg",
      genres: ["Action", "Adventure"],
      platforms: ["PC", "PlayStation 4", "Xbox One"],
    },
    {
      name: "God of War",
      released: "2018-04-20",
      rating: 4.9,
      backgroundImage: "https://media.rawg.io/media/games/4be/4be6a6ad0364751a96229c56bf69be59.jpg",
      genres: ["Action", "Adventure"],
      platforms: ["PC", "PlayStation 4"],
    },
    {
      name: "Elden Ring",
      released: "2022-02-25",
      rating: 4.7,
      backgroundImage: "https://media.rawg.io/media/games/73e/73eecb8909e0c39a2a41d01d7b0b9877.jpg",
      genres: ["RPG", "Action"],
      platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox One", "Xbox Series S/X"],
    },
    {
      name: "Cyberpunk 2077",
      released: "2020-12-10",
      rating: 4.2,
      backgroundImage: "https://media.rawg.io/media/games/26d/26d4437715bee60138dab4a7c8c59c92.jpg",
      genres: ["RPG", "Action"],
      platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox One", "Xbox Series S/X"],
    },
    {
      name: "Hades",
      released: "2020-09-17",
      rating: 4.8,
      backgroundImage: "https://media.rawg.io/media/games/b45/b45575f34285f2c4479c9a5f719d972e.jpg",
      genres: ["Action", "Indie"],
      platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox One", "Xbox Series S/X", "Nintendo Switch"],
    },
    {
      name: "Hollow Knight",
      released: "2017-02-24",
      rating: 4.7,
      backgroundImage: "https://media.rawg.io/media/games/562/562553814dd54e001a541e4ee83a591c.jpg",
      genres: ["Action", "Indie"],
      platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch"],
    },
    {
      name: "Celeste",
      released: "2018-01-25",
      rating: 4.8,
      backgroundImage: "https://media.rawg.io/media/games/baf/baf9905270314e07e0814a5f16b04fc8.jpg",
      genres: ["Platformer", "Indie"],
      platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch"],
    },
    {
      name: "Stardew Valley",
      released: "2016-02-26",
      rating: 4.9,
      backgroundImage: "https://media.rawg.io/media/games/7fa/7fa0b586293c5861ee32490e953a4996.jpg",
      genres: ["Simulation", "RPG"],
      platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch", "iOS", "Android"],
    },
    {
      name: "Minecraft",
      released: "2011-11-18",
      rating: 4.6,
      backgroundImage: "https://media.rawg.io/media/games/736/73619bd336c894d6941d926bfd563946.jpg",
      genres: ["Sandbox", "Survival"],
      platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch", "iOS", "Android"],
    },
  ];

  console.log("📦 Guardando datos de ejemplo...");

  for (const game of mockGames) {
    await prisma.game.create({
      data: {
        name: game.name,
        released: game.released,
        rating: game.rating,
        backgroundImage: game.backgroundImage,
        favorite: false,
        genres: {
          connectOrCreate: game.genres.map((name: string) => ({
            where: { name },
            create: { name },
          })),
        },
        platforms: {
          connectOrCreate: game.platforms.map((name: string) => ({
            where: { name },
            create: { name },
          })),
        },
      },
    });
  }

  console.log(`✅ ${mockGames.length} juegos guardados en la base de datos`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
