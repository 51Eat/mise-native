/** Where these tokens came from. `sha256` is of the tokens.css bytes at `commit`. */
export declare const tokensSource: {
    readonly repository: "51Eat/web";
    readonly path: "resources/js/mise/tokens.css";
    readonly commit: "3233b29abf20fa59ca3bd123c8c8d3e02ca49059";
    readonly sha256: "95891f6d57678cd333bf6771580aef8aee009309598e235c5b0000d64d5f13de";
};
/** The seven palette colours. Each one has exactly one meaning (R1). */
export declare const palette: {
    readonly tomato: "#b84328";
    readonly pine: "#4a6843";
    readonly cider: "#c97334";
    readonly olive: "#7c5e3c";
    readonly fleece: "#d2bfa2";
    readonly stone: "#49423d";
    readonly milk: "#f9f6f1";
};
/** Darkened or lightened variants of the palette, not new hues. */
export declare const derived: {
    readonly tomatoHover: "#a63a20";
    readonly tomatoOnDark: "#e9a08c";
    readonly fleeceStrong: "#c3ae8d";
};
/** Backgrounds, hairlines and the form-control outline. */
export declare const surfaces: {
    readonly shell: "#ede7dd";
    readonly page: "#f9f6f1";
    readonly paper: "#ffffff";
    readonly tint: "#f3ede3";
    readonly border: "#e7ded0";
    readonly borderStrong: "#d8cbb6";
    readonly borderControl: "#a18556";
};
/** Text ramp. ink3 is meta only, never body (R8.2). */
export declare const ink: {
    readonly ink1: "#49423d";
    readonly ink2: "rgba(73, 66, 61, 0.76)";
    readonly ink3: "rgba(73, 66, 61, 0.48)";
    readonly inkInvert: "#f9f6f1";
};
/** Focus ring colour (R8.3). Use `focus.ring`. */
export declare const focus: {
    readonly ring: "rgba(74, 104, 67, 0.45)";
};
/** Corner radii (R3.2). Nothing outside this scale. */
export declare const radius: {
    readonly control: 12;
    readonly surface: 10;
    readonly card: 14;
    readonly dialog: 20;
    readonly pill: 999;
};
/** Control and row heights (R3.3). Visual heights, not touch targets. */
export declare const height: {
    readonly control: 40;
    readonly controlSm: 32;
    readonly row: 44;
    readonly rowDense: 36;
    readonly bar: 60;
};
/** Type scale (R2.2). Hard caps. */
export declare const fontSize: {
    readonly pageTitle: 26;
    readonly featureTitle: 22;
    readonly cardTitle: 15;
    readonly label: 11;
    readonly metric: 30;
    readonly body: 16;
    readonly meta: 14;
};
/** CSS box shadows, parsed. See shadowStyle() in mobile.ts for the React Native form. */
export declare const shadow: {
    readonly overlay: {
        readonly offsetX: 0;
        readonly offsetY: 12;
        readonly blur: 32;
        readonly spread: 0;
        readonly color: "rgba(35, 29, 25, 0.18)";
    };
    readonly cardHover: {
        readonly offsetX: 0;
        readonly offsetY: 4;
        readonly blur: 14;
        readonly spread: 0;
        readonly color: "rgba(0, 0, 0, 0.09)";
    };
};
/** Motion durations in ms (R6.1). */
export declare const duration: {
    readonly hover: 100;
    readonly card: 140;
    readonly overlay: 200;
    readonly dialog: 280;
};
/** First family of the web font stacks. These are CSS names, not the names the apps register with expo-font; see `fonts` in mobile.ts. */
export declare const webFontFamily: {
    readonly display: "Gunterz";
    readonly body: "Crimson Pro";
    readonly accent: "Instrument Serif";
};
