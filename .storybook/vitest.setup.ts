import { setProjectAnnotations } from '@storybook/vue3';
import * as previewAnnotations from './preview';

const annotations = setProjectAnnotations([previewAnnotations]);

export default annotations;
