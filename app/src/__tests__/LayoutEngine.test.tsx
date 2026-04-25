import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { LayoutEngine } from '../components/LayoutEngine';

describe('LayoutEngine', () => {
  it('renders children correctly', () => {
    render(<LayoutEngine><div>Test Content</div></LayoutEngine>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders the Machined Kinetic Agent title', () => {
    render(<LayoutEngine><div>Content</div></LayoutEngine>);
    expect(screen.getByText('Machined Kinetic Agent')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<LayoutEngine><div>Content</div></LayoutEngine>);
    const mainContainer = screen.getByLabelText('Machined Kinetic Agent Main Interface');
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer).toHaveAttribute('tabIndex', '0');
  });

  it('matches snapshot', () => {
    const { container } = render(<LayoutEngine><div>Snapshot Test</div></LayoutEngine>);
    expect(container).toMatchSnapshot();
  });
});
