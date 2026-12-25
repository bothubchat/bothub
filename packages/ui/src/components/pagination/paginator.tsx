import { ArrowDownIcon, ArrowNarrowLeftIcon } from '@/ui/icons';
import classes from './styles.module.scss';
import { PaginatorProps } from './types';
import { emptySpace, usePaginatorPages } from './utils';

const itemClassName = classes.item;
const activeItemClassName = `${classes.item} ${classes['item-active']} ${classes.disabled}`;
const disabledItemClassName = `${classes.item} ${classes.disabled}`;
const controlClassName = classes.control;
const disabledControlClassName = `${classes.control} ${classes.disabled}`;
const arrowClassName = classes.arrow;
const arrowNextClassName = `${classes.arrow} ${classes['arrow-next']}`;
const caretClassName = classes.caret;
const caretNextClassName = `${classes.caret} ${classes['caret-next']}`;

export const Paginator = ({
  current,
  onChange,
  lastPage,
  arrowStyles = 'default',
  'aria-label': ariaLabel,
  prevPageAriaLabel,
  nextPageAriaLabel,
}: PaginatorProps) => {
  const pages = usePaginatorPages(current ?? 1, lastPage);

  const changePage = (page: number) => {
    onChange(page);
  };

  const handlePrevPage = () => {
    if (!current || current <= 1) {
      onChange(lastPage);
    } else {
      onChange(current - 1);
    }
  };

  const handleNextPage = () => {
    if (!current || current >= lastPage) {
      onChange(1);
    } else {
      onChange(current + 1);
    }
  };

  const controlClassNames =
    lastPage === 1 ? disabledControlClassName : controlClassName;

  return (
    <div
      className={classes.root}
      role="navigation"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        className={controlClassNames}
        aria-disabled={lastPage === 1 || undefined}
        aria-label={prevPageAriaLabel}
        onClick={handlePrevPage}
      >
        {arrowStyles === 'caret' ? (
          <ArrowDownIcon className={caretClassName} />
        ) : (
          <ArrowNarrowLeftIcon className={arrowClassName} />
        )}
      </button>
      {pages.map((page) => {
        const active = page.value === current;
        let className = itemClassName;
        if (active) {
          className = activeItemClassName;
        } else if (page.value === emptySpace) {
          className = disabledItemClassName;
        }

        return (
          <button
            key={page.id}
            type="button"
            className={className}
            aria-current={active ? 'page' : undefined}
            {...(page.value === emptySpace && {
              tabIndex: -1,
              'aria-hidden': true,
            })}
            onClick={
              typeof page.value === 'number'
                ? changePage.bind(null, page.value)
                : () => {}
            }
          >
            {page.value}
          </button>
        );
      })}
      <button
        type="button"
        className={controlClassNames}
        aria-disabled={lastPage === 1 || undefined}
        aria-label={nextPageAriaLabel}
        onClick={handleNextPage}
      >
        {arrowStyles === 'caret' ? (
          <ArrowDownIcon className={caretNextClassName} />
        ) : (
          <ArrowNarrowLeftIcon className={arrowNextClassName} />
        )}
      </button>
    </div>
  );
};
