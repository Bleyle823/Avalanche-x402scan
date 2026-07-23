import { createChainSyncTask } from '../../../../sync';
import { avalancheChainConfig } from './config';

export const avalancheSyncTransfers = createChainSyncTask(avalancheChainConfig);
