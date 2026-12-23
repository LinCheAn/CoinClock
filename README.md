# CoinClock 蝦幣簽到

每天在背景自動完成台灣蝦皮蝦幣簽到的 Chrome 擴充功能。

> [!WARNING]
> 自動操作違反蝦皮使用規範，可能導致帳號受限或凍結，請自行評估風險。本專案與蝦皮無關。

## 功能

- **每日排程**：在指定時間以背景分頁簽到，不會搶走目前的畫面。
- **當日補簽**：錯過時間時，當天再開啟 Chrome 就會補簽；不會補前一天的。
- **唯讀測試**：只檢查能否找到簽到按鈕，不點擊，也不計入當日次數。
- **異常提醒**：需要登入、驗證或無法確認結果時，會顯示通知與圖示標記。
- **本機紀錄**：設定和最近 30 筆紀錄只存在 `chrome.storage.local`。

## 安裝

1. 下載 [CoinClock-Chrome-2.0.zip](outputs/CoinClock-Chrome-2.0.zip)，解壓縮到固定位置。
2. 在 Chrome 開啟 `chrome://extensions`，打開「開發人員模式」。
3. 按「載入未封裝項目」，選擇解壓縮後的 `Extension` 資料夾。

也可以 clone 這個 repo，直接載入根目錄的 `Extension` 資料夾。請只在一個 Chrome 設定檔啟用。

## 使用

1. 在同一個 Chrome 設定檔登入[蝦皮](https://shopee.tw/shopee-coins)。
2. 從工具列的拼圖選單開啟 CoinClock，按「唯讀測試」確認頁面可以辨識。
3. 勾選「每日背景簽到」，選好時間後按「儲存設定」。

排程預設停用。如果儲存時已經過了設定的時間，而且當天還沒嘗試過，就會立即簽到。

## 限制

- Chrome 必須開著，而且至少有一個一般視窗；無痕視窗不算。
- 排程依電腦的當地時間執行。
- 自動排程每天只嘗試一次，失敗後不會自動重試。「立即簽到」也會計入當日次數。
- 擴充功能不會處理登入或安全性驗證，遇到時請自行完成。
- 「頁面顯示已簽到」只代表網頁狀態，是否入帳請到蝦皮確認。
- 蝦皮改版後可能無法辨識簽到按鈕。

## 權限

| 權限 | 用途 |
| --- | --- |
| `alarms` | 每日排程與逾時處理 |
| `storage` | 儲存設定與紀錄 |
| `notifications` | 簽到異常時通知 |
| `https://shopee.tw/shopee-coins*` | 在蝦幣頁辨識並點擊簽到按鈕 |

## 測試

需要 Node.js，不必安裝其他套件。在根目錄執行：

```bash
node tests/schedule.cjs
node tests/test.cjs
```

測試使用模擬的 Chrome API 與網頁，不會連線到蝦皮。

## 專案結構

| 路徑 | 內容 |
| --- | --- |
| `Extension/` | Chrome 擴充功能原始碼 |
| `tests/` | 自動測試 |
| `outputs/` | 安裝壓縮檔 |

舊版（0.1 Electron 版與 1.x macOS App）已移除，可在 [`archive-legacy`](https://github.com/LinCheAn/CoinClock/tree/archive-legacy) 標籤查看。

## 移除

在 `chrome://extensions` 移除 CoinClock 即可，本機設定與紀錄會一併清除。

## 授權

本專案採用 [MIT 授權條款](LICENSE)。
