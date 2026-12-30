import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { SwitcherSelect } from './index';
import classes from './styles.module.scss';

describe('SwitcherSelect', () => {
  afterEach(() => {
    cleanup();
  });

  test('selects the clicked option and ignores clicks on the active one', () => {
    const onChange = vi.fn();
    customRender(
      <SwitcherSelect
        options={['api', 'dashboard']}
        onChange={onChange}
      />,
    );
    const [api, dashboard] = screen.getAllByRole('button');

    expect(api.getAttribute('aria-pressed')).toBe('true');
    expect(dashboard.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(api);
    expect(onChange).not.toHaveBeenCalled();
    expect(api.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(dashboard);
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(dashboard.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(dashboard);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('does not submit a surrounding form', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    customRender(
      <form onSubmit={onSubmit}>
        <SwitcherSelect options={['api', 'dashboard']} />
      </form>,
    );

    screen.getAllByRole('button').forEach((button) => {
      expect(button.getAttribute('type')).toBe('button');
      fireEvent.click(button);
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-switcher-select',
      option: 'bh-switcher-select__option',
      slider: 'bh-switcher-select__slider',
    });
  });

  test('renders the container, the slider and the options', () => {
    const { container } = customRender(
      <SwitcherSelect
        options={['api', 'dashboard']}
        className="custom"
      />,
    );
    const root = container.firstElementChild!;
    const [slider, ...options] = Array.from(root.children) as HTMLElement[];

    expect(root.getAttribute('class')).toBe('bh-switcher-select custom');
    expect(root).toHaveAttribute('role', 'group');
    expect(slider.getAttribute('class')).toBe('bh-switcher-select__slider');
    expect(slider).toHaveAttribute('aria-hidden', 'true');
    // Measured from the option (0 in jsdom), set inline.
    expect(slider.style.left).toBe('0px');
    expect(slider.style.width).toBe('0px');
    options.forEach((option) => {
      expect(option.tagName).toBe('BUTTON');
      expect(option.getAttribute('class')).toBe('bh-switcher-select__option');
    });
  });

  test('className goes to the container', () => {
    const { container } = customRender(
      <SwitcherSelect
        options={['api', 'dashboard']}
        className="custom"
      />,
    );

    expect(container.firstElementChild!.className).toBe(
      'bh-switcher-select custom',
    );
  });
});
