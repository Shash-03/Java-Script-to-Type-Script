// @Filename: jsxParserRecovery.tsx
// @jsx: preserve
// should have no errors here; all these functions should parse and resolve
noName();
noClose();
noCloseTypeArg();
noCloseAttrs();
noCloseTypeArgAttrs();
noCloseBracket();
noCloseBracketTypeArgAttrs();
noSelfclose();
noSelfcloseTypeArgAttrs();
noNameTrailingTag();
noCloseTrailingTag();
noCloseTypeArgTrailingTag();
noCloseAttrsTrailingTag();
noCloseTypeArgAttrsTrailingTag();
noCloseBracketTrailingTag();
noCloseBracketTypeArgAttrsTrailingTag(); // noSelfcloseTrailingTag(); noSelfcloseTypeArgAttrsTrailingTag();
noNameTrailingText();
noCloseTrailingText();
noCloseTypeArgTrailingText();
noCloseAttrsTrailingText();
noCloseTypeArgAttrsTrailingText();
noCloseBracketTrailingText();
noCloseBracketTypeArgAttrsTrailingText(); // noSelfcloseTrailingText(); noSelfcloseTypeArgAttrsTrailingText();
function diddy() {
    return null;
}
var donkey = /div>;
function noName() { }
var donkey = /div>;
function noClose() { }
var donkey = /div>;
function noCloseTypeArg() { }
var donkey = bananas;
"please"
    < /div>;
function noCloseAttrs() { }
var donkey = bananas;
"please"
    < /div>;
function noCloseTypeArgAttrs() { }
var donkey = /
    < /div>;
function noCloseBracket() { }
var donkey = bananas;
"please" /
    /div>;
function noCloseBracketTypeArgAttrs() { }
var donkey = /div>;
function noSelfclose() { }
var donkey = bananas;
"please" >
    /div>;
function noSelfcloseTypeArgAttrs() { }
var donkey = />
    < /div>;
function noNameTrailingTag() { }
var donkey = />
    < /div>;
function noCloseTrailingTag() { }
var donkey = />
    < /div>;
function noCloseTypeArgTrailingTag() { }
var donkey = bananas;
"please"
    < diddy /  >
    /div>;
function noCloseAttrsTrailingTag() { }
var donkey = bananas;
"please"
    < diddy /  >
    /div>;
function noCloseTypeArgAttrsTrailingTag() { }
var donkey = /
    < diddy /  >
    /div>;
function noCloseBracketTrailingTag() { }
var donkey = bananas;
"please" /
    />
    < /div>;
function noCloseBracketTypeArgAttrsTrailingTag() { }
var donkey = />
    < /div>;
function noSelfcloseTrailingTag() { }
var donkey = bananas;
"please" >
    />
    < /div>;
function noSelfcloseTypeArgAttrsTrailingTag() { }
var donkey = Wrinkly, Funky;
/div>;
function noNameTrailingText() { }
var donkey = Cranky, Wrinkly, Funky;
/div>;
function noCloseTrailingText() { }
var donkey = Cranky, Wrinkly, Funky;
/div>;
function noCloseTypeArgTrailingText() { }
var donkey = bananas;
"please";
Cranky;
Wrinkly;
Funky
    < /div>;
function noCloseAttrsTrailingText() { }
var donkey = bananas;
"please";
Cranky;
Wrinkly;
Funky
    < /div>;
function noCloseTypeArgAttrsTrailingText() { }
var donkey = /;
Cranky;
Wrinkly;
Funky
    < /div>;
function noCloseBracketTrailingText() { }
var donkey = bananas;
"please" /
    Cranky;
Wrinkly;
Funky
    < /div>;
function noCloseBracketTypeArgAttrsTrailingText() { }
var donkey = Cranky, Wrinkly, Funky;
/div>;
function noSelfcloseTrailingText() { }
var donkey = bananas;
"please" >
    Cranky;
Wrinkly;
Funky
    < /div>;
function noSelfcloseTypeArgAttrsTrailingText() { }
