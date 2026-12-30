import { part } from '@/ui/utils/part';
import { tableClasses } from './class-names';

// The content of a Table: a TableHead and a TableBody with rows of TableCell.

export const TableHead = part('thead')({ className: tableClasses.head });

export const TableBody = part('tbody')({ className: tableClasses.body });

export const TableRow = part('tr')({ className: tableClasses.row });
