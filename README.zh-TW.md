# Sirius

[English](README.md) | 繁體中文 | [日本語](README.ja.md)

[![CI](https://github.com/andy23512/sirius/actions/workflows/ci.yml/badge.svg)](https://github.com/andy23512/sirius/actions/workflows/ci.yml)
[![Web trial](https://github.com/andy23512/sirius/actions/workflows/pages.yml/badge.svg)](https://andy23512.github.io/sirius/)
[![Live demo](https://img.shields.io/badge/demo-andy23512.github.io%2Fsirius-5aa0ff)](https://andy23512.github.io/sirius/)
[![Latest release](https://img.shields.io/github/v/release/andy23512/sirius)](https://github.com/andy23512/sirius/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/andy23512/sirius/total)](https://github.com/andy23512/sirius/releases)
[![License: MIT](https://img.shields.io/github/license/andy23512/sirius)](LICENSE)
![Platforms](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey)

![Sirius — 按下的按鍵會亮起的 CharaChorder 3D 佈局](docs/screenshot.png)

**[試用網頁版 →](https://andy23512.github.io/sirius/)** — 佈局檢視與按鍵測試可以直接在任何瀏覽器中執行，不需要安裝。網頁版只能偵測該分頁取得焦點時按下的按鍵；[桌面版](https://github.com/andy23512/sirius/releases/latest)則提供全域按鍵擷取（任何應用程式、任何視窗）。

這是一款給 CharaChorder 3D 裝置使用的跨平台桌面按鍵測試工具，以 **Angular 20** + **Electron** 製作，介面提供英文、繁體中文與日文。它有兩個部分：

> 畫面截圖是用 `npm run screenshot` 產生的（[tools/screenshot.cjs](tools/screenshot.cjs)）。

1. **佈局檢視** — 以 SVG 繪製 CharaChorder 3D 佈局，並顯示每個按鍵的字元／標籤。可以選擇內建的裝置佈局、上傳自己的裝置佈局，以及選擇作業系統的鍵盤佈局（QWERTY、AZERTY、注音……）。用「層」、Shift、AltGr 切換鈕可以看到其他層，並標示出要到達該層必須按住的按鍵。**按下的按鍵會即時亮起**（紅色）— 按下一個鍵，它的位置就會發亮。
2. **全域按鍵測試** — **全域**偵測按鍵（包含在其他應用程式中按下的按鍵），並列出能取得的每個按鍵資訊（名稱、原始 keycode、DOM code、目前的修飾鍵）。位於畫面下方的可收合面板。

兩個部分共用同一個 `GlobalKeyService`。有 Electron 橋接時，會從任何應用程式擷取按鍵；在一般瀏覽器（包含[網頁版](https://andy23512.github.io/sirius/)）中，則退回使用 DOM 按鍵事件（僅限該分頁取得焦點時）— 足以體驗即時高亮，但無法取代桌面版的全域擷取。

## 語言

介面有英文、繁體中文與日文。預設跟隨瀏覽器（桌面版為作業系統）的語言：日文 → 日文、中文 → 繁體中文、英文與其他語言 → 英文。簡體中文不在支援範圍內，會顯示英文。也可以在「設定」最上方的語言選單改變，選擇會存在 `localStorage`，系統匣選單也會一起切換。

文字放在 `src/app/i18n/`（`languages.ts` 負責語言偵測、`messages/{en,zh-TW,ja}.ts` 是各語言的訊息表、`key-labels/` 是按鍵名稱）；系統匣選單的文字在主程序的 `electron/i18n.js`。新增文字時，三種語言都要補，型別會要求每個語言都有，測試也會檢查沒有空字串、繁體中文沒有簡體字。

## 桌面視窗模式

標題列有三個按鈕：

- **⚙ 設定** — 開啟對話框，內含語言、裝置佈局選單、上傳、作業系統佈局選單，以及第三拇指開關（`src/app/settings-dialog/`）。這些項目移出主畫面，讓畫面保持簡潔。
- **📌 釘選在最上層** — `setAlwaysOnTop(true, 'screen-saver')`，浮在其他視窗之上（包含全螢幕的應用程式）。
- **穿透浮動視窗**（眼睛圖示）— 背景透明、隱藏所有介面（只有佈局浮在畫面上），並讓視窗**滑鼠可穿透**，所以你可以在底下的應用程式中打字，同時看著浮動視窗上的按鍵亮起。右上角會留著一小組**控制按鈕** — 一個**移動把手**（拖曳它可以移動浮動視窗的位置）和一個**結束按鈕** — 視窗其他部分都可穿透時，靠 hover-forward 技巧（`forward:true` + `setIgnoreMouseEvents`，做法同 aqua-sprite）讓這組按鈕保持可操作；拖曳把手時，會透過 `moveBy` IPC（`win.setPosition`）移動視窗。全域快速鍵 **⌘/Ctrl + Shift + O** 也能切換這個模式（在一般瀏覽器中，焦點在分頁時同樣可用）。
- **🪟 視窗邊框** — 在無邊框浮動視窗和**一般的作業系統邊框視窗**（「原本」的樣子，有原生標題列與紅黃綠按鈕）之間切換。`frame`／`transparent` 建立後就無法切換，所以這會重新建立視窗（畫面重新載入；佈局與作業系統的選擇會保留）。穿透模式需要透明，所以有邊框時無法使用。

Electron 視窗一開始是無邊框 + 透明的（`electron/main.js`）；一般模式下畫面會畫上不透明的背景，穿透模式下則完全透明。標題列是拖曳區。視窗狀態存在主程序，並透過 `window.sirius.windowControls`（`WindowService`）提供給畫面。

**視窗的位置與大小，以及釘選與邊框狀態，會在重新啟動後保留**（存放在應用程式 userData 中的 `window-state.json`；穿透模式不會還原，超出螢幕的位置會改用預設值）。進入穿透模式時會**自動啟用釘選在最上層**，讓浮動視窗浮在其他視窗之上，離開時則恢復先前的釘選狀態。

### 系統匣圖示

**系統匣／選單列圖示**（手工繪製的星形 — 不使用圖檔；`makeStarIcon` 在執行時產生範本 PNG）。**左鍵點擊切換視窗**（顯示／隱藏）；**右鍵點擊開啟選單**（macOS／Windows 使用 `click`／`right-click` 事件 + `popUpContextMenu`；Linux 則固定使用 `setContextMenu`，因為它的點擊事件不可靠）。選單與標題列的控制項對應：**設定…**、**釘選在最上層**、**穿透浮動視窗**、**視窗邊框**（都是會反映目前狀態的核取項目），以及**顯示視窗**與**結束**。在 macOS／Windows 上，選單在每次右鍵點擊時重新建立，所以勾選狀態永遠是最新的。選單文字會跟著介面語言切換：啟動時使用作業系統的語言，之後使用你在設定中選擇的語言（`language-set` IPC）。從系統匣選擇**設定…**時，會離開穿透模式（讓視窗可以操作）、顯示視窗，並通知畫面開啟對話框（`menu-open-settings` → `WindowService.settingsRequested`）。這讓應用程式即使在滑鼠穿透的浮動視窗狀態，或視窗已關閉時（在 macOS 上關閉視窗會讓它繼續留在系統匣）也能使用。

## 佈景

配色只在 `src/styles.scss` 定義一次（`:root` CSS 變數），並以這顆星命名：**Sirius（天狼星）**是光譜型 A1V — 藍白色。底色是深夜空的深藍（`--sirius-bg`）、強調與啟用中控制項使用藍白色的天藍（`--sirius-accent`）、即時按鍵則使用溫暖的琥珀色「閃爍」（`--sirius-pressed`）。改動這三個變數就能替整個應用程式換配色。

### 即時高亮如何運作

Electron 主程序會把每個 uiohook keycode 對應到 DOM `code` 字串（`KeyA`、`Space`……）並轉送出去。畫面依選擇的裝置佈局建立一份 `code → 位置` 對照表（`src/app/layout-viewer/code-to-positions.ts`），並點亮符合的位置。這**與佈局無關**：裝置上的某個位置不論作業系統的鍵盤佈局是什麼，送出的都是固定的 HID 按鍵，所以這個對應不依賴所選的作業系統佈局。裝置上的兩個空白鍵都會送出 `Space`，所以按下空白鍵時兩個都會亮。

### 即時高亮的限制

高亮的原理，是把作業系統收到的**標準鍵盤按鍵**反推回佈局上的位置。凡是不會產生單純、一對一的鍵盤按鍵的動作，都無法準確反映。已知的情況：

- **CharaChorder 特有的非標準按鍵（`tangent-cc-lib` 的 `NON_KEY_ACTIONS`）。** 這些動作不會送出標準鍵盤按鍵（或送出的不是鍵盤事件），所以全域鍵盤攔截無法把它們對應到某個位置。整個類別都不支援，包括：
  - **層／按鍵對應切換** — `PrimaryKeymapLeft/Right`、`SecondaryKeymapLeft/Right`、`TertiaryKeymapLeft/Right`、`QuaternaryKeymapLeft/Right`。（層會_跟著_你接著輸入的按鍵走，但切換鍵本身永遠不會亮。）
  - **滑鼠動作** — `MouseLeftClick`、`MouseRightClick`、`MouseMiddleClick`、`MouseMove*`、`MouseScrollCoast*`（這些是滑鼠事件；我們只攔截鍵盤）。
  - **媒體／消費性控制按鍵** — `PlayPause`、`NextTrack`、`PreviousTrack`、`Mute`、`VolumeUp`、`VolumeDown`、`BrightnessUp`、`BrightnessDown`、`Search`、`Back`、`Forward`（這些是 HID 消費性用途，不是標準 keycode；libuiohook 無法穩定回報）。
  - **裝置內部／和弦序列器功能** — `Dup`、`GTM`、`Impulse`、`PressNext`、`ReleaseNext`、`HoldCompound`、`ReleaseCompound`、`Join`、`Delay1Ms`、`AmbidextrousThrowoverLeft/Right`、`RestartInputDevice`、`NoKeyPressed`、每個開關的 `…Center` 重新對應，以及 `NoBreakSpace`。
- **內建 Shift 的按鍵**（佈局中動作帶有 `withShift` 的按鍵，例如 `?` = `Shift`+`Slash`，或 `!` = `Shift`+`1`）。這類位置**只有在按住 Shift 時**才會亮，所以單獨按 `/` 不會再點亮 `?`。剩下的模糊情況則相反：因為這個鍵會自動送出 `Shift`+code，按下它看起來和「按住某個 Shift 鍵時按基本按鍵」完全一樣 — 所以有 Shift 的位置、沒有 Shift 的位置（以及 Shift 的位置）會一起亮。
- **和弦輸出。** 按下和弦（同時按幾個位置）時，裝置會為整個輸出的字送出一串按鍵（以及倒退鍵）。亮起的位置反映的是**輸出**的字母，不是實際按下的實體和弦。
- **Alt 碼**（`WindowsAltCode` 動作）。字元是透過 `Alt` + 數字鍵盤的序列輸入（僅限 Windows）；攔截到的是 `Alt`／數字鍵事件，而不是觸發它們的位置。
- **鍵盤重新對應／自訂工具**（Karabiner-Elements、AutoHotkey、PowerToys Keyboard Manager、`hidutil` 等）。如果作業系統在裝置送出按鍵_之後_重新對應了按鍵，攔截到的是**重新對應後**的按鍵，所以亮起的位置反映的是重新對應的結果 — 而不是裝置上實際按下的按鍵。
- **模糊的按鍵。** 同一個按鍵出現在多個位置或多個層時，會點亮**每一個**符合的位置 — 沒辦法判斷實際按的是哪一個（例如兩個空白鍵，或出現在多處的字母）。
- **少見的 keycode。** 國際／較少見的按鍵（`IntlBackslash`、`IntlRo`、`IntlYen`、部分 `Numpad*` 變體）可能攔截不到對應的 DOM `code`，因此不會亮。

另外請注意，_字元標籤_也假設所選的作業系統鍵盤佈局和作業系統實際使用中的佈局相同；若不同，標籤就會是錯的，即使位置仍會正確亮起（位置對應與佈局無關）。

## 佈局檢視

重複使用 [`tangent-cc-lib`](https://www.npmjs.com/package/tangent-cc-lib) 的 CharaChorder 核心資料：實體位置的幾何資料（`POSITION_CODE_LAYOUT`）、內建裝置佈局、所有作業系統鍵盤佈局、動作表，以及 code→字元的對應。SVG 繪製（`src/app/layout-viewer/`）移植自 Alnitak 專案的佈局檢視。

- **選擇裝置佈局** — 內建佈局（CharaChorder One / Two / CCU、Master Forge、CharaChorder Lite，以及單手版本）加上上傳的佈局。內建佈局以目前語言顯示名稱，產品名稱保持原文。
- **上傳裝置佈局** — 接受 CharaChorder 備份檔（`{ history: [[ { type:'layout', device, layout } ]] }`）或單純的 `{ layout: [...] }`；存放在 `localStorage`。錯誤訊息會以目前的語言顯示。
- **選擇作業系統佈局** — 220 多種鍵盤佈局，可搜尋；預設為 `US`。佈局名稱不翻譯。
- **套用目前作業系統的佈局** — 在 Electron 中，會讀取作業系統正在使用的佈局（透過 [`native-keymap`](https://www.npmjs.com/package/native-keymap)），與目前選擇不同時，設定對話框會出現套用它的按鈕；不會自動套用。比對採保守策略，沒把握時就不顯示按鈕：Windows 以 KLID 比對，Linux 以目前啟用的 XKB 佈局／變體比對，macOS 只認得 US/ABC、Dvorak（含左手／右手）與 Colemak，注音等輸入法不會被偵測。僅瀏覽器的網頁試用版無法使用。

滑鼠移到按鍵上時，會以原生提示顯示它的名稱（字元、死鍵、操作代碼，或「退格鍵」「空白鍵（左）」這類按鍵名稱），同樣依目前的語言顯示。

按下按鍵時也會**跟著輸入的層**：如果按下的按鍵只存在於非主要層（例如第二層的數字），檢視會切換到該層，讓顯示的標籤正確。

圖示標籤的繪製（Material Symbols Rounded 字型子集合）與字型的重新產生方式，請見[英文版 README](README.md#layout-viewer)。

## 開發

測試、架構、執行、打包、發佈與簽署等開發相關說明，只提供英文，請見[英文版 README](README.md#tests)。

## macOS 權限

應用程式第一次執行時，macOS 會封鎖全域攔截，直到你授予權限。開啟**系統設定 → 隱私權與安全性**，然後在下列兩個項目中啟用這個應用程式（開發期間會顯示為 **Electron**）：

- **輔助使用**
- **輸入監控**

授予權限後請重新啟動應用程式。沒有這個權限時，視窗仍會開啟，但不會擷取任何按鍵事件。

應用程式會自動偵測這件事：在 macOS 上，主程序會檢查 `systemPreferences.isTrustedAccessibilityClient`，若缺少權限，畫面會顯示一個橫幅，附有**開啟設定**按鈕（直接連到輔助使用的設定頁）。缺少權限時，主程序會持續輪詢，所以授予權限後橫幅會自動消失（`AccessibilityService` ← `window.sirius.accessibility`）。在非 macOS 的平台上不需要權限，橫幅也不會出現。

## 平台說明

- **macOS** — 需要上述的輔助使用權限。無邊框／透明的浮動視窗、滑鼠穿透、釘選在最上層與系統匣都能運作。對外發佈的版本必須經過簽署與公證（見英文版的 Packaging），否則 Gatekeeper 會封鎖。
- **Windows** — 全域攔截不需要特別的權限。透明浮動視窗與滑鼠穿透可以運作。未簽署的 `.exe` 安裝檔會觸發 SmartScreen（「其他資訊 → 仍要執行」）。
- **Linux** — 在 **X11**（包含 XWayland）下可以運作。在原生 **Wayland** 工作階段下，全域鍵盤攔截通常**無法擷取其他應用程式的按鍵**（Wayland 限制全域輸入），透明與滑鼠穿透也取決於合成器。想要完整功能，建議使用 X11 工作階段。

## 每個事件回報的內容

| 欄位      | 範例           | 說明                               |
| --------- | -------------- | ---------------------------------- |
| `type`    | `keydown`      | `keydown` 或 `keyup`               |
| `key`     | `A`            | 由 keycode 推得的名稱              |
| `keycode` | `30`           | uiohook 的原始 keycode（實體按鍵） |
| 修飾鍵    | `Ctrl + Shift` | shift / ctrl / alt / meta 的狀態   |

## 授權

[MIT](LICENSE) © andy23512。

這是一個**非官方**的工具，與 CharaChorder 沒有隸屬關係，也未獲其背書。CharaChorder 的裝置資料來自 [`tangent-cc-lib`](https://www.npmjs.com/package/tangent-cc-lib)。
