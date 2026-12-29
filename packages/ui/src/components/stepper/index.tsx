import React, { memo } from 'react';
import { Typography } from '@/ui/components/typography';
import { CheckSmallIcon } from '@/ui/icons';
import { getStepClassNames, stepperClasses as classes } from './class-names';
import type { StepStatus } from './types';

export interface StepperProps {
  activeStep: number;
  stepLabels: (string | number)[];
  className?: string;
}

export const Stepper = memo((props: StepperProps) => (
  <div
    className={
      props.className ? `${classes.root} ${props.className}` : classes.root
    }
  >
    {props.stepLabels.map((label, index) => {
      const classNames = getStepClassNames(getStatus(props.activeStep, index));

      return (
        <React.Fragment key={index}>
          <div className={classNames.point}>
            <Typography
              variant="body-l-semibold"
              className={classNames.value}
            >
              {label}
            </Typography>

            <div className={classNames.check}>
              <CheckSmallIcon
                size={24}
                className={classes['check-icon']}
              />
            </div>
          </div>

          {index < props.stepLabels.length - 1 && (
            <div className={classNames.line} />
          )}
        </React.Fragment>
      );
    })}
  </div>
));

const getStatus = (activeStep: number, index: number): StepStatus => {
  if (activeStep === index) {
    return 'active';
  }

  if (activeStep > index) {
    return 'complete';
  }

  return 'incomplete';
};
