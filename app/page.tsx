'use client';

import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import Image from 'next/image';
import Link from 'next/link';
import { Bookmark, Heart, Loader2, Play, Star, ChevronRight } from 'lucide-react';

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

type Game = {
  id: string;
  name: string;
  rating: number;
  backgroundImage: string | null;
  favorite: boolean;
};

export default function Home() {
  const { loading, error, data } = useQuery<{ games: Game[] }>(GET_GAMES);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 mx-auto text-accent animate-spin" />
          <p className="text-text-muted text-sm font-mono">Cargando...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center space-y-3 max-w-md px-4">
          <div className="w-10 h-10 mx-auto rounded-lg bg-hot/10 border border-hot/30 flex items-center justify-center">
            <svg className="w-5 h-5 text-hot" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-hot font-medium text-sm">Error al cargar</p>
          <p className="text-text-dim text-xs">{error.message}</p>
        </div>
      </div>
    );
  }

  const games = data?.games ?? [];
  const featured = games[0];
  const rest = games.slice(1);

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-50 bg-bg/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded bg-accent flex items-center justify-center">
              <Bookmark className="w-4 h-4 text-bg" fill="currentColor" />
            </div>
            <span className="font-display font-bold text-base tracking-tight text-text group-hover:text-accent transition-colors">
              GAMEVERSE
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-text-dim">
              {games.length} juegos
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {featured && (
          <section className="mb-10 animate-fade-in">
            <FeaturedGame game={featured} />
          </section>
        )}

        {rest.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="font-display font-bold text-sm uppercase tracking-wider text-text-muted">
                Catálogo
              </h2>
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {rest.map((game, i) => (
                <GameCard key={game.id} game={game} index={i} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function FeaturedGame({ game }: { game: Game }) {
  return (
    <Link href={`/games/${game.id}`} className="group block">
      <div className="relative rounded-lg overflow-hidden bg-surface border border-border hover:border-accent/50 transition-all duration-300">
        <div className="aspect-[21/9] relative">
          {game.backgroundImage ? (
            <Image
              src={game.backgroundImage}
              alt={game.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="100vw"
              priority
            />
          ) : (
            <div className="w-full h-full bg-surface-2 flex items-center justify-center">
              <Play className="w-16 h-16 text-text-dim" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg/60 to-transparent opacity-60" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-accent font-semibold">
                  Destacado
                </span>
                {game.favorite && (
                  <Heart className="w-3.5 h-3.5 text-hot" fill="currentColor" />
                )}
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-text leading-tight">
                {game.name}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 bg-bg/60 backdrop-blur-sm rounded px-2.5 py-1.5 border border-border shrink-0">
              <Star className="w-3.5 h-3.5 text-star" fill="currentColor" />
              <span className="text-sm font-bold text-text tabular-nums">{game.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function GameCard({ game, index }: { game: Game; index: number }) {
  return (
    <article className="group flex flex-col bg-surface rounded-lg overflow-hidden border border-border hover:border-accent/40 transition-all duration-200 animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
      <Link href={`/games/${game.id}`} className="block">
        <div className="relative aspect-[4/3] bg-surface-2 overflow-hidden">
          {game.backgroundImage ? (
            <Image
              src={game.backgroundImage}
              alt={game.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Play className="w-10 h-10 text-text-dim" />
            </div>
          )}
          {game.favorite && (
            <div className="absolute top-2 right-2">
              <Heart className="w-4 h-4 text-hot drop-shadow-lg" fill="currentColor" />
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-col gap-2 p-3 flex-1">
        <Link href={`/games/${game.id}`}>
          <h2 className="text-sm font-semibold text-text leading-snug line-clamp-2 hover:text-accent transition-colors">
            {game.name}
          </h2>
        </Link>

        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 text-star" fill="currentColor" />
            <span className="text-xs font-medium text-text-muted tabular-nums">
              {game.rating.toFixed(1)}
            </span>
          </div>
          <Link
            href={`/games/${game.id}`}
            className="text-[10px] font-semibold uppercase tracking-wider text-accent hover:text-accent-hover transition-colors flex items-center gap-0.5"
          >
            Ver <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
