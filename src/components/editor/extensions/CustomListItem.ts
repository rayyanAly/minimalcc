import { ListItem } from '@tiptap/extension-list-item';
import { Node as ProseMirrorNode } from 'prosemirror-model';

export const CustomListItem = ListItem.extend({
  // Keep schema as-is for compatibility with toggleList()
  content: 'paragraph block*',

  renderHTML({ node, HTMLAttributes }) {
    const isSingleParagraph =
      node.childCount === 1 &&
      node.firstChild?.type.name === 'paragraph';

    // If <li> has exactly one <p>, flatten the inline children
    if (isSingleParagraph) {
      const inlineChildren = renderInlineChildren(node.firstChild!);
      return ['li', HTMLAttributes, ...inlineChildren];
    }

    // Default fallback: let TipTap handle children as-is
    return ['li', HTMLAttributes, 0];
  },

  parseHTML() {
    return [{ tag: 'li' }];
  },
});

// Helper to convert ProseMirror inline children to HTML spec
function renderInlineChildren(paragraphNode: ProseMirrorNode): any[] {
  const children: any[] = [];

  paragraphNode.forEach(child => {
    const renderer = child.type.spec.toDOM;
    if (typeof renderer === 'function') {
      const domSpec = renderer(child);
      children.push(domSpec);
    } else if (Array.isArray(renderer)) {
      children.push(renderer);
    } else {
      children.push(['span', {}, child.text || '']);
    }
  });

  return children;
}
