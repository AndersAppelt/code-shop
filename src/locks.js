import { EditorState, StateField } from '@codemirror/state';
import { Decoration, EditorView } from '@codemirror/view';

// In a project's starter files, «like this» marks the only parts a kid may edit.
// A file with no markers is fully editable.
export function parseMarkers(text) {
  const regions = [];
  let doc = '';
  let start = null;
  for (const ch of text) {
    if (ch === '«') start = doc.length;
    else if (ch === '»' && start !== null) { regions.push([start, doc.length]); start = null; }
    else doc += ch;
  }
  return { doc, regions: regions.length ? regions : null };
}

const editable = Decoration.mark({ class: 'cm-editable', inclusive: true });

// Inclusive marks grow when typing at their edges and survive being emptied, so a kid can always type again.
// shortcut: an emptied region is invisible (zero width); add a placeholder widget if kids get lost.
export function lockExtension(regions) {
  const field = StateField.define({
    create: () => Decoration.set(regions.map(([from, to]) => editable.range(from, to)), true),
    update: (set, tr) => set.map(tr.changes),
    provide: (f) => EditorView.decorations.from(f),
  });
  const filter = EditorState.changeFilter.of((tr) => {
    if (!tr.docChanged) return true;
    const set = tr.startState.field(field);
    let ok = true;
    tr.changes.iterChangedRanges((fromA, toA) => {
      let inside = false;
      set.between(fromA, toA, (from, to) => { if (from <= fromA && toA <= to) inside = true; });
      if (!inside) ok = false;
    });
    return ok;
  });
  return { extension: [field, filter], regionsOf: (state) => rangesOf(state.field(field)) };
}

function rangesOf(set) {
  const out = [];
  for (let it = set.iter(); it.value; it.next()) out.push([it.from, it.to]);
  return out;
}
