CoinClock Native · Apple Silicon · macOS 14+
以 bash build.sh 重建。僅本機簽署，未公證。
從選單列「◷ 蝦幣」開啟蝦皮登入。初次讀取舊版時間、最後嘗試日期與最近紀錄，排程預設關閉。登入後關閉網頁視窗。如遇驗證或無法進入蝦幣頁，請保留舊版。確認可用後先停用舊版，再設定新版每日時間。自動操作有停權風險。
每 30 秒和喚醒時檢查。失敗當日不自動重試。手動執行也計入今日。停用不會中斷進行中的工作。
在桌面 Terminal 從本目錄執行
"CoinClock Native.app/Contents/MacOS/CoinClock" --test
"CoinClock Native.app/Contents/MacOS/CoinClock" --fixture
"CoinClock Native.app/Contents/MacOS/CoinClock" --live-readonly
tests.txt 為邏輯測試。fixture.txt 為本機 HTML 點擊。readonly.txt 為無登入、無點擊的實站測試，實站要求驗證。後兩項實測使用獨立 bundle ID。未驗證登入持久性、真實領幣、通知、開機與跨日執行。
