import { common, createLowlight } from 'lowlight';
import { useState, useEffect, useCallback } from 'react';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKitExtension from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import ImageExtension from '@tiptap/extension-image';
import LinkExtension from '@tiptap/extension-link';
import TextAlignExtension from '@tiptap/extension-text-align';
import PlaceholderExtension from '@tiptap/extension-placeholder';
import CodeBlockLowlightExtension from '@tiptap/extension-code-block-lowlight';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';

import Box from '@mui/material/Box';
import Portal from '@mui/material/Portal';
import Backdrop from '@mui/material/Backdrop';
import FormHelperText from '@mui/material/FormHelperText';

import { Toolbar } from './toolbar';
import { EditorRoot } from './styles';
import { mergeClasses } from 'minimal-shared/utils';
import { editorClasses } from './classes';
import type { EditorProps } from './types';

/* ------------------------------------------------------------- */
/* 🧹 Helper: remove <p> wrapper from every <li> before emitting  */
/* ------------------------------------------------------------- */
function flattenListParagraphs(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  doc.querySelectorAll('li').forEach((li) => {
    if (
      li.children.length === 1 &&
      li.firstElementChild?.tagName === 'P'
    ) {
      const p = li.firstElementChild as HTMLElement;
      li.innerHTML = p.innerHTML; // unwrap
    }
  });

  return doc.body.innerHTML;
}

/* ------------------------------------------------------------- */
/* Custom TextStyle (adds font-size support)                     */
/* ------------------------------------------------------------- */
const CustomTextStyle = TextStyle.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      fontSize: {
        default: null,
        parseHTML: (el) => el.style.fontSize?.replace(/['"]+/g, ''),
        renderHTML: (attrs) =>
          attrs.fontSize ? { style: `font-size:${attrs.fontSize}` } : {},
      },
    };
  },
});

/* ------------------------------------------------------------- */

export function Editor({
  sx,
  ref,
  error,
  onChange,
  slotProps,
  helperText,
  resetValue,
  className,
  editable = true,
  fullItem = false,
  value: content = '',
  placeholder = 'Write something awesome…',
  dir,
  ...other
}: EditorProps & { dir?: 'rtl' | 'ltr' }) {
  /* full-screen toggle */
  const [fullScreen, setFullScreen] = useState(false);
  const handleToggleFullScreen = useCallback(
    () => setFullScreen((p) => !p),
    [],
  );

  /* lowlight for code-block */
  const lowlight = createLowlight(common);

  /* ------------------- TipTap instance ----------------------- */
  const editor = useEditor({
    content,
    editable,
    extensions: [
      Underline,
      StarterKitExtension.configure({
        codeBlock: false,
        code: { HTMLAttributes: { class: editorClasses.content.codeInline } },
        heading: { HTMLAttributes: { class: editorClasses.content.heading } },
        horizontalRule: { HTMLAttributes: { class: editorClasses.content.hr } },
        blockquote: { HTMLAttributes: { class: editorClasses.content.blockquote } },
        bulletList: { HTMLAttributes: { class: editorClasses.content.bulletList } },
        orderedList: { HTMLAttributes: { class: editorClasses.content.orderedList } },
        listItem: { HTMLAttributes: { class: editorClasses.content.listItem } },
      }),
      CustomTextStyle,
      Color.configure({ types: ['textStyle'] }),
      PlaceholderExtension.configure({
        placeholder,
        emptyEditorClass: editorClasses.content.placeholder,
      }),
      ImageExtension.configure({
        HTMLAttributes: { class: editorClasses.content.image },
      }),
      TextAlignExtension.configure({ types: ['heading', 'paragraph'] }),
      LinkExtension.configure({
        autolink: true,
        openOnClick: false, // keep selection instead of navigating
        HTMLAttributes: { class: editorClasses.content.link },
      }),
      CodeBlockLowlightExtension.configure({
        lowlight,
        HTMLAttributes: { class: editorClasses.content.codeBlock },
      }),
    ],
    onUpdate({ editor: ed }) {
      /* 👉 clean list HTML before bubbling out */
      onChange?.(flattenListParagraphs(ed.getHTML()));
    },
    ...other,
  });

  /* sync external value */
  useEffect(() => {
    const t = setTimeout(() => {
      if (editor?.isEmpty && content && content !== '<p></p>') {
        editor.commands.setContent(content);
      }
    }, 100);
    return () => clearTimeout(t);
  }, [content, editor]);

  /* reset handler */
  useEffect(() => {
    if (resetValue && !content) {
      editor?.commands.clearContent();
    }
  }, [resetValue, content, editor]);

  /* lock body scroll while in full-screen */
  useEffect(() => {
    document.body.style.overflow = fullScreen ? 'hidden' : '';
  }, [fullScreen]);

  /* ------------------- Render ----------------------- */
  return (
    <Portal disablePortal={!fullScreen}>
      {fullScreen && (
        <Backdrop open sx={(t) => ({ zIndex: t.zIndex.modal - 1 })} />
      )}

      <Box
        {...slotProps?.wrapper}
        sx={[
          {
            display: 'flex',
            flexDirection: 'column',
            ...(!editable && { cursor: 'not-allowed' }),
          },
          ...(Array.isArray(slotProps?.wrapper?.sx)
            ? slotProps?.wrapper?.sx
            : [slotProps?.wrapper?.sx]),
        ]}
      >
        <EditorRoot
          error={!!error}
          disabled={!editable}
          fullScreen={fullScreen}
          className={mergeClasses([editorClasses.root, className])}
          sx={sx}
        >
          <Toolbar
            editor={editor}
            fullItem={fullItem}
            fullScreen={fullScreen}
            onToggleFullScreen={handleToggleFullScreen}
          />

          <EditorContent
            ref={ref}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            editor={editor}
            className={`${editorClasses.content.root} tiptap`}
            dir={dir}
          />
        </EditorRoot>

        {helperText && (
          <FormHelperText error={!!error} sx={{ px: 2 }}>
            {helperText}
          </FormHelperText>
        )}
      </Box>
    </Portal>
  );
}
