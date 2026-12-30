import React, { useCallback } from 'react';
import { flatten } from 'flat';
import { Typography } from '@/ui/components/typography';
import { useTheme } from '@/ui/theme';
import styles from './styles.module.scss';

export const Theme: React.FC = () => {
  const theme = useTheme();

  const handleItemClick = useCallback((value: string) => {
    window.navigator.clipboard.writeText(value);
    alert('Copied to clipboard');
  }, []);

  return (
    <div className={styles.root}>
      {Object.entries(theme).map(([category, data], index) => {
        const categoryName: string =
          category[0].toUpperCase() + category.substring(1);

        return (
          <div key={index}>
            <Typography className={styles.title}>{categoryName}</Typography>
            <div className={styles.list}>
              {Object.entries(flatten(data) as Record<string, unknown>).map(
                ([name, value], index) => {
                  if (typeof value === 'string' || typeof value === 'number') {
                    let previewNode: React.ReactNode;
                    switch (category) {
                      case 'colors':
                        previewNode = (
                          <span
                            className={styles.preview}
                            style={{
                              background: value.toString(),
                              borderColor:
                                value === theme.colors.base.black
                                  ? '#4F536A'
                                  : '#181F2F',
                            }}
                          />
                        );
                        break;
                      default:
                        previewNode = (
                          <span className={styles.preview}>{value}</span>
                        );
                        break;
                    }

                    return (
                      <span
                        className={styles.item}
                        key={index}
                        onClick={handleItemClick.bind(
                          null,
                          `theme.${category}.${name}`,
                        )}
                      >
                        {previewNode}
                        <span className={styles.text}>
                          <Typography className={styles.name}>
                            {name}
                          </Typography>
                          <Typography className={styles.value}>
                            {value}
                          </Typography>
                        </span>
                      </span>
                    );
                  }

                  return null;
                },
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
