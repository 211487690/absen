import React from 'react';
import { KartuSantri, CardOrientation } from './KartuSantri';
import { Santri, Guru, TPQSettings } from '../types';

export interface KTPCardProps {
  person: Santri | Guru;
  type: 'santri' | 'guru';
  settings: TPQSettings;
  side?: 'front' | 'back' | 'both';
  orientation?: CardOrientation;
  showActions?: boolean;
}

// Re-export KartuSantri as KTPCard for complete backward compatibility
export const KTPCard: React.FC<KTPCardProps> = (props) => {
  return <KartuSantri {...props} />;
};

export { KartuSantri };
