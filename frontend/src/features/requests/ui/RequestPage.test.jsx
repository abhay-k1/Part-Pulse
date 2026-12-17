import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Provider } from 'react-redux';
import { createAppStore } from '../../../app/store.js';
import { routes } from '../../../app/routes.jsx';
import { PartTag } from '../../../shared/components/PartTag.jsx';

describe('PartPulse UI', () => {
  it('renders the LandingPage hero and navigation links', () => {
    const store = createAppStore();
    const router = createMemoryRouter(routes, { initialEntries: ['/'] });

    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    expect(screen.getByText(/A line is down/i)).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /Send an urgent request/i }).length,
    ).toBeGreaterThanOrEqual(1);
  });

  it('renders a PartTag with match chip, trust score, and restart time', () => {
    const offer = {
      supplierId: 'sup-kulkarni',
      listingId: 'lst-101',
      displayName: 'NBC 6204 ZZ',
      matchType: 'safe_equivalent',
      matchReason: 'Same bore and width',
      condition: 'Refurbished',
      quantityAvailable: 6,
      priceInr: 210,
      distanceKm: 3.0,
      estimatedRestartMinutes: 160,
      pingStatus: 'pending',
      trust: { score: 91, isNew: false, daysSinceVerified: 0.01 },
    };

    render(<PartTag offer={offer} rank={1} selected={true} onSelect={() => {}} />);

    expect(screen.getByText('NBC 6204 ZZ')).toBeInTheDocument();
    expect(screen.getByText('Safe equivalent')).toBeInTheDocument();
    expect(screen.getByText('91')).toBeInTheDocument();
    expect(screen.getByText('2 h 40 m')).toBeInTheDocument();
  });
});
