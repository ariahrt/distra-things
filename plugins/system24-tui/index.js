(() => {
  // system24 TUI: a Vendetta-family plugin (Bunny, Revenge and forks).
  // The loader evaluates this file as `vendetta => { return <this expression> }`,
  // so `vendetta` is in scope and the object returned below is the plugin.
  //
  // How it works: every element Discord renders goes through React's JSX
  // runtime (`jsx` / `jsxs`). A `before` patch there rewrites each element's
  // `style` on the way in, so the change reaches every screen without having
  // to find each component by name.

  const { findByProps } = vendetta.metro;
  const { React, ReactNative } = vendetta.metro.common;
  const { before } = vendetta.patcher;
  const storage = vendetta.plugin.storage;

  // Defaults mirror system24's own options.
  const DEFAULTS = {
    squareCorners: true, // --unrounding: on
    roundAvatars: false, // --round-pfp: off
    borders: true, // 2px panel borders
    borderColor: "#6f6f6f33", // system24 --border (oklch 54% / 0.2)
    borderWidth: 2, // --border-thickness: 2px
  };
  for (const key in DEFAULTS) storage[key] ??= DEFAULTS[key];

  const RADIUS_KEYS = [
    "borderRadius",
    "borderTopLeftRadius",
    "borderTopRightRadius",
    "borderBottomLeftRadius",
    "borderBottomRightRadius",
    "borderTopStartRadius",
    "borderTopEndRadius",
    "borderBottomStartRadius",
    "borderBottomEndRadius",
  ];
  const NO_RADIUS = Object.fromEntries(RADIUS_KEYS.map(k => [k, 0]));

  const flatten = ReactNative.StyleSheet.flatten;

  const maxRadius = flat => {
    let r = 0;
    for (const k of RADIUS_KEYS) if (typeof flat[k] === "number" && flat[k] > r) r = flat[k];
    return r;
  };

  // A circle: square box whose radius is at least half its side (avatars, status dots).
  const isCircle = (flat, radius) =>
    typeof flat.width === "number" &&
    flat.width === flat.height &&
    radius >= flat.width / 2 - 1;

  // Returns the extra style to lay over an element's own, or null for none.
  const overrideFor = style => {
    const flat = flatten(style);
    if (!flat) return null;
    const radius = maxRadius(flat);
    if (radius <= 0) return null;

    const circle = isCircle(flat, radius);
    if (circle && storage.roundAvatars) return null;

    const extra = storage.squareCorners ? { ...NO_RADIUS } : {};

    // Rounded surfaces with a fill (cards, inputs, bubbles, buttons) become boxes.
    const isSurface =
      !circle && radius >= 6 && flat.backgroundColor != null && !flat.borderWidth;
    if (storage.borders && isSurface) {
      extra.borderWidth = storage.borderWidth;
      extra.borderColor = storage.borderColor;
    }

    return Object.keys(extra).length ? extra : null;
  };

  const rewrite = style => {
    if (style == null) return style;
    if (typeof style === "function") {
      // Pressable's style={({ pressed }) => ...}
      return state => rewrite(style(state));
    }
    const extra = overrideFor(style);
    return extra ? [style, extra] : style;
  };

  const patchArgs = args => {
    const props = args[1];
    if (props && props.style != null) {
      try {
        args[1] = { ...props, style: rewrite(props.style) };
      } catch {
        // Never break rendering over a style we could not read.
      }
    }
  };

  const unpatches = [];

  const settings = () => {
    const { useProxy } = vendetta.storage;
    const { FormSwitchRow, FormSection, FormText } = vendetta.ui.components.Forms;
    const { ScrollView } = ReactNative;
    useProxy(storage);

    const row = (key, label, subLabel) =>
      React.createElement(FormSwitchRow, {
        key,
        label,
        subLabel,
        value: storage[key],
        onValueChange: v => (storage[key] = v),
      });

    return React.createElement(
      ScrollView,
      { style: { flex: 1 } },
      React.createElement(
        FormSection,
        { title: "system24" },
        row("squareCorners", "Square corners", "Removes rounding everywhere (system24 unrounding)."),
        row("roundAvatars", "Keep avatars round", "Off matches system24's square profile pictures."),
        row("borders", "Panel borders", "Thin borders on cards, inputs, bubbles and buttons."),
      ),
      React.createElement(FormText, { style: { padding: 16 } },
        "Reopen a screen to see changes. Pair with the system24 theme and the DM Mono font pack."),
    );
  };

  return {
    onLoad() {
      const runtime = findByProps("jsx", "jsxs");
      if (runtime) {
        unpatches.push(before("jsx", runtime, patchArgs));
        unpatches.push(before("jsxs", runtime, patchArgs));
      }
      // Older code paths still call React.createElement directly.
      unpatches.push(before("createElement", React, patchArgs));
    },
    onUnload() {
      for (const unpatch of unpatches.splice(0)) unpatch();
    },
    settings,
  };
})()
