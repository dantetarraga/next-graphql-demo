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
