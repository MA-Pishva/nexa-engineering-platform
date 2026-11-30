import {Link} from '@/i18n/navigation';
import type {ComponentProps} from 'react';

type Href = ComponentProps<typeof Link>['href'];
type Item = { href: Href; label: string };

export default function FooterSection({
  title,
  items
}: {
  title: string;
  items: Item[];
}) {
  return (
    <div>
      <h4 className="text-lg font-semibold text-white mb-4">{title}</h4>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="text-blue-100 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
