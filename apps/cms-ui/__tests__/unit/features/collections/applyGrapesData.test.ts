import { describe, it, expect, beforeEach } from 'vitest';
import grapesjs, { type Editor } from 'grapesjs';
import { applyGrapesData } from '../../../../src/features/collections/pages/editors/GrapesJSEditor';
import { getStarterPagesForCategory } from '../../../../src/features/collections/constants/starter-pages.constants';

describe('applyGrapesData', () => {
  let editor: Editor;

  beforeEach(() => {
    editor = grapesjs.init({
      headless: true,
      storageManager: false,
    } as never) as Editor;
  });

  it('preserves inline HTML styles alongside external css for starter templates', () => {
    const [saasHome] = getStarterPagesForCategory('saas');
    expect(saasHome).toBeDefined();
    applyGrapesData(editor, saasHome!.body);

    const css = editor.getCss() ?? '';
    expect(css).toContain('.saas-page');
    expect(css).toContain('background-color');
    expect(css).toContain('padding');
  });

  it('clears prior styles before loading replacement data', () => {
    applyGrapesData(editor, {
      builder: 'grapesjs',
      html: '<div class="old-box">Old</div>',
      css: '.old-box { color: red; }',
    });
    expect(editor.getCss()).toContain('.old-box');

    applyGrapesData(editor, {
      builder: 'grapesjs',
      html: '<div class="new-box" style="padding: 24px;">New</div>',
      css: '.new-box { color: blue; }',
    });

    const css = editor.getCss() ?? '';
    expect(css).not.toContain('.old-box');
    expect(css).toContain('.new-box');
    expect(css).toContain('padding:24px');
  });
});
