import {registerRoot} from 'remotion';
import {filmRoot} from '@suppose/kit';
import * as shots from '../custom/Shots';
registerRoot(filmRoot(shots));
