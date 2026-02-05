
import { MappingTable } from './types';

export const NUM_TO_LETTER: MappingTable = {
  '0': 'A',
  '1': 'B',
  '2': 'C',
  '3': 'D',
  '4': 'E',
  '5': 'F',
  '6': 'G',
  '7': 'H',
  '8': 'I',
  '9': 'J'
};

export const LETTER_TO_NUM: MappingTable = Object.fromEntries(
  Object.entries(NUM_TO_LETTER).map(([num, letter]) => [letter, num])
);

export const OLD_PLATE_REGEX = /^[A-Z]{3}-?[0-9]{4}$/i;
export const MERCOSUL_PLATE_REGEX = /^[A-Z]{3}[0-9]{1}[A-J]{1}[0-9]{2}$/i;
