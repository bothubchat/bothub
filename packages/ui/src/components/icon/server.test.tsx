import React, { forwardRef, memo } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { icon, isIconComponent } from './component';
import type { IconContextValue } from './context';

// The React of server components has no contexts. `useMemo` is there, but it
// needs a render: here it makes the value at once.
vi.mock('react', async (importOriginal) => {
  const original = await importOriginal<typeof import('react')>();
  const react = {
    ...original,
    createContext: undefined,
    useMemo: (create: () => unknown) => create(),
  };

  return { ...react, default: react };
});

const { IconProvider } = await import('./context');

type AnyElement = React.ReactElement<{
  children?: React.ReactNode;
  iconContext?: IconContextValue;
}>;

const Eye = icon(() => null);
const Card: React.FC<React.PropsWithChildren> = ({ children }) => (
  <div>{children}</div>
);
/** Renders an icon of its own. */
const Close = () => <Eye />;

const value = { size: 22, fill: 'currentColor', stroke: 'currentColor' };

/** What IconProvider gives to React in a server component. */
const provide = (children: React.ReactNode): React.ReactNode => {
  const type = IconProvider as unknown as {
    (props: object): AnyElement;
  };

  return type({ ...value, children }).props.children;
};

const childrenOf = (node: React.ReactNode) =>
  (node as AnyElement).props.children as AnyElement & AnyElement[];
const contextOf = (node: React.ReactNode) =>
  (node as AnyElement).props.iconContext;

describe('IconProvider in a server component', () => {
  test('an icon in tags and components, at any depth', () => {
    const section = provide(
      <section>
        <h2>Title</h2>
        <Card>
          <span>
            <Eye />
          </span>
        </Card>
      </section>,
    );
    const [title, card] = childrenOf(section);

    expect(contextOf(childrenOf(childrenOf(card)))).toEqual(value);
    expect(title.props).toEqual({ children: 'Title' });
  });

  test('fragments and arrays: the keys stay', () => {
    const list = provide(
      <ul>
        {['a', 'b'].map((id) => (
          <li key={id}>
            <>
              <Eye key="icon" />
              {id}
            </>
          </li>
        ))}
      </ul>,
    );
    const items = childrenOf(list);

    expect(items.map(({ key }) => key)).toEqual(['a', 'b']);
    items.forEach((item, index) => {
      const [first, text] = childrenOf(childrenOf(item));
      expect(contextOf(first)).toEqual(value);
      expect(first.key).toBe('icon');
      expect(text).toBe(['a', 'b'][index]);
    });

    // An array of one element stays an array.
    const single = provide(<ul>{[<Eye key="a" />]}</ul>);
    expect(childrenOf(single)).toHaveLength(1);
    expect(contextOf(childrenOf(single)[0])).toEqual(value);
  });

  test('its children themselves, texts and nothing', () => {
    const children = provide(['text', null, <Eye key="a" />, 0, false]);

    expect(children).toEqual([
      'text',
      null,
      expect.objectContaining({ key: 'a', props: { iconContext: value } }),
      0,
      false,
    ]);
    expect(provide(null)).toBe(null);
    expect(provide('text')).toBe('text');
  });

  test('stops at a provider inside: nothing is merged', () => {
    const nested = (
      <IconProvider size={10}>
        <Eye />
      </IconProvider>
    );
    const [inner, outer] = childrenOf(
      provide(
        <div>
          {nested}
          <Eye />
        </div>,
      ),
    );

    expect(inner).toBe(nested);
    expect(contextOf(outer)).toEqual(value);
  });

  test('elements without icons are the same elements', () => {
    const tree = (
      <div>
        <Card>
          <Close />
        </Card>
        {[<p key="a">text</p>]}
        {null}
      </div>
    );

    expect(provide(tree)).toBe(tree);

    const [untouched, changed] = childrenOf(
      provide(
        <div>
          {tree}
          <Card>
            <Eye />
          </Card>
        </div>,
      ),
    );
    expect(untouched).toBe(tree);
    expect(contextOf(childrenOf(changed))).toEqual(value);
  });

  test('other props, functions and client components', () => {
    const start = <Eye />;
    const Slot: React.FC<{
      start: React.ReactNode;
      children: () => React.ReactNode;
    }> = () => null;
    const slot = <Slot start={start}>{() => <Eye />}</Slot>;
    expect(provide(slot)).toBe(slot);

    // A reference of a bundler to a module with `use client`.
    const Client = Object.assign(() => null, {
      $$typeof: Symbol.for('react.client.reference'),
    }) as unknown as React.FC<React.PropsWithChildren>;
    const client = <Client />;
    expect(provide(client)).toBe(client);
    expect(contextOf(childrenOf(provide(<Client>{start}</Client>)))).toEqual(
      value,
    );
  });

  test('React asks for no keys of the children that are written out', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const tree = childrenOf(
      provide(
        <div>
          <Eye />
          <p>text</p>
        </div>,
      ),
    ) as unknown as { _store: { validated: number } }[];

    expect(tree.map(({ _store }) => _store.validated)).toEqual([1, 1]);

    const { children } = (
      <>
        <Eye />
        <p>text</p>
      </>
    ).props;
    expect(
      (provide(children) as unknown as typeof tree).map(
        ({ _store }) => _store.validated,
      ),
    ).toEqual([1, 1]);
    expect(error).not.toHaveBeenCalled();
  });
});

describe('icon()', () => {
  test('marks the wrapper of an icon, memo and forwardRef too', () => {
    const Wrapper = ({ $active }: { $active: boolean }) =>
      $active ? <Eye /> : null;
    expect(isIconComponent(Wrapper)).toBe(false);
    // The props of the wrapper are kept.
    const Marked = icon(Wrapper);
    expect(contextOf(provide(<Marked $active />))).toEqual(value);

    expect(isIconComponent(icon(memo(Close)))).toBe(true);
    expect(isIconComponent(icon(forwardRef(() => null)))).toBe(true);
    expect(isIconComponent(memo(Close))).toBe(false);
    expect(isIconComponent('svg')).toBe(false);
    expect(isIconComponent(null)).toBe(false);
  });
});
