CoinClock Native 1.3 · Apple Silicon · macOS 14+ · Google Chrome
將 App 放在應用程式後開啟。在 Chrome 的 chrome://extensions 開啟開發人員模式並載入未封裝項目。以 Command Shift G 選擇 ~/Library/Application Support/CoinClockChrome/Extension 。更新後在 Chrome 重新載入 CoinClock Companion，檢查版本為 1.3。
在安裝擴充功能的 Chrome 設定檔登入蝦皮。請只在一個設定檔載入。按「Chrome 唯讀測試」會開啟背景分頁供檢查，不點擊簽到。只有手動登入會主動開啟前景頁面。
排程需 App 執行。每 30 秒及喚醒時檢查，擴充功能約每 30 秒領取任務。沒有一般 Chrome 視窗時等候，跨日不補昨天。簽到成功後關閉該背景分頁，驗證失敗保留分頁。請至蝦皮確認是否入帳。自動操作可能造成帳號限制。
移除前先停用排程並退出，在 Chrome 移除擴充功能，再移除 ~/Library/Application Support/Google/Chrome/NativeMessagingHosts/local.coinclock.bridge.json 及 ~/Library/Application Support/CoinClockChrome 與 App。
使用 bash build.sh 建置。測試用 "CoinClock Native.app/Contents/MacOS/CoinClock" --test、node test.cjs 和 node background.cjs。僅本機簽署。
