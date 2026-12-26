import { highlightAll } from "microlighter";

import { AddAnotherComponent } from "../components/add-another/index.js";
import { AutoSaveComponent } from "../components/auto-save/index.js";
import { CharacterCountComponent } from "../components/character-count/index.js";
import { CheckboxesFieldComponent } from "../components/checkboxes/index.js";
import { ColorInputFieldComponent } from "../components/color-input/index.js";
import { ErrorSummaryComponent } from "../components/error-summary/index.js";
import { EventDurationComponent } from "../components/event-duration/index.js";
import { FileInputFieldController } from "../components/file-input/index.js";
import { GeoInputFieldComponent } from "../components/geo-input/index.js";
import { MediaToolbarComponent } from "../components/media-toolbar/index.js";
import { NotificationBannerComponent } from "../components/notification-banner/index.js";
import { RadiosFieldComponent } from "../components/radios/index.js";
import { SharePreviewComponent } from "../components/share-preview/index.js";
import { SyntaxHighlightComponent } from "../components/syntax-highlight/index.js";
import { TagInputFieldComponent } from "../components/tag-input/index.js";
import { TextareaFieldComponent } from "../components/textarea/index.js";
import { TimeZoneInputFieldComponent } from "../components/time-zone-input/index.js";

customElements.define("add-another", AddAnotherComponent);
customElements.define("auto-save", AutoSaveComponent);
customElements.define("character-count", CharacterCountComponent);
customElements.define("checkboxes-field", CheckboxesFieldComponent);
customElements.define("color-input-field", ColorInputFieldComponent);
customElements.define("error-summary", ErrorSummaryComponent);
customElements.define("file-input-field", FileInputFieldController);
customElements.define("event-duration", EventDurationComponent);
customElements.define("geo-input-field", GeoInputFieldComponent);
customElements.define("media-toolbar", MediaToolbarComponent);
customElements.define("notification-banner", NotificationBannerComponent);
customElements.define("radios-field", RadiosFieldComponent);
customElements.define("share-preview", SharePreviewComponent);
customElements.define("syntax-highlight", SyntaxHighlightComponent);
customElements.define("tag-input-field", TagInputFieldComponent);
customElements.define("textarea-field", TextareaFieldComponent);
customElements.define("time-zone-input-field", TimeZoneInputFieldComponent);

highlightAll();
