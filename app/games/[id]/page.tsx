'use client';

import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import { ChevronLeft, Heart, Loader2, Play, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const GET_GAME = gql`
  query GetGame($id: ID!) {
    game(id: $id) {
      id
      name
      released
      rating
      backgroundImage
      favorite
      genres {
        name
      }
      platforms {
        name
      }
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

type Game = {
  id: string;
  name: string;
  released: string | null;
  rating: number;
  backgroundImage: string | null;
  favorite: boolean;
  genres: { name: string }[];
  platforms: { name: string }[];
};

export default function GameDetail() {
  const params = useParams();
  const id = params.id as string;

  const { loading, error, data } = useQuery<{ game: Game | null }>(GET_GAME, {
    variables: { id },
  });

  const [toggleFavorite, { loading: toggling }] = useMutation(TOGGLE_FAVORITE);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-accent animate-spin" />
      </div>
    );
  }

  if (error || !data?.game) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-12 h-12 mx-auto rounded-lg bg-surface border border-border flex items-center justify-center">
            <svg className="w-6 h-6 text-text-dim" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-text-muted text-sm">{error ? 'Error al cargar' : 'Juego no encontrado'}</p>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-hover transition-colors">
            <ChevronLeft className="w-4 h-4" />
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const game = data.game;

  const handleToggleFavorite = () => {
    toggleFavorite({ variables: { id: game.id } });
  };

  const formattedDate = game.released
    ? new Date(game.released + 'T00:00:00').toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen bg-bg">
      <nav className="sticky top-0 z-50 bg-bg/80 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 flex items-center">
          <Link
            href="/"
            className="flex items-center gap-2 text-text-muted hover:text-text transition-colors text-xs font-mono uppercase tracking-wider"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Catálogo
          </Link>
        </div>
      </nav>

      <article className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
        <div className="relative rounded-lg overflow-hidden bg-surface border border-border mb-8">
          <div className="aspect-[21/9] relative">
            {game.backgroundImage ? (
              <Image
                src={game.backgroundImage}
                alt={game.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 1024px"
                priority
              />
            ) : (
              <div className="w-full h-full bg-surface-2 flex items-center justify-center">
                <Play className="w-20 h-20 text-text-dim" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent" />
          </div>
        </div>

        <div className="w-full gap-8">
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                {game.genres.length > 0 && game.genres.map((genre) => (
                  <span
                    key={genre.name}
                    className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-accent/10 text-accent border border-accent/20"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="font-display font-bold text-3xl sm:text-4xl text-text leading-tight">
                  {game.name}
                </h1>
                <button
                  onClick={handleToggleFavorite}
                  disabled={toggling}
                  title={game.favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                  className={`shrink-0 flex items-center justify-center p-2.5 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                    game.favorite
                      ? 'bg-hot/10 border border-hot/30 text-hot hover:bg-hot/20'
                      : 'bg-surface-2 border border-border text-text-muted hover:border-accent/40 hover:text-accent'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${game.favorite ? 'fill-current' : ''}`} fill={game.favorite ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            {game.platforms.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[10px] font-mono uppercase tracking-widest text-text-dim">
                  Plataformas
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {game.platforms.map((platform) => (
                    <span
                      key={platform.name}
                      className="text-xs px-2.5 py-1 rounded bg-surface border border-border text-text-muted"
                    >
                      {platform.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="bg-surface rounded-lg border border-border p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-text-dim">
                    Rating
                  </span>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-star" fill="currentColor" />
                    <span className="text-xl font-bold text-text tabular-nums">{game.rating.toFixed(1)}</span>
                    <span className="text-xs text-text-dim">/5</span>
                  </div>
                </div>

                {formattedDate && (
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-text-dim">
                      Lanzamiento
                    </span>
                    <span className="text-xs text-text-muted">{formattedDate}</span>
                  </div>
                )}
              </div>
            </div>
          </div>   
        </div>
      </article>
    </div>
  );
}
