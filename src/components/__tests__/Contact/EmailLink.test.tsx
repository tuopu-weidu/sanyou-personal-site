import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const contact = vi.hoisted(() => ({ email: '' }));
vi.mock('@/data/profile.json', () => ({ default: contact }));

import EmailLink from '../../Contact/EmailLink';

afterEach(() => {
  contact.email = '';
});

describe('EmailLink', () => {
  it('omits the email action without a confirmed public address', () => {
    render(<EmailLink />);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('shows the real address and encodes reserved local-part characters', () => {
    contact.email = 'hi#notes?x@example.com';
    render(<EmailLink />);
    const link = screen.getByRole('link', {
      name: '電子郵件 hi#notes?x@example.com',
    });
    expect(link).toHaveAttribute('href', 'mailto:hi%23notes%3Fx@example.com');
    expect(link).toHaveTextContent(contact.email);
  });
});
