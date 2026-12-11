import { describe,it,expect } from 'vitest';
import { render,screen } from '@testing-library/react';
import App from './App';
describe('Evently application',()=>{it('renders brand and discovery navigation',()=>{render(<App/>);expect(screen.getByText('evently.')).toBeInTheDocument();expect(screen.getByText('Discover')).toBeInTheDocument();});});
