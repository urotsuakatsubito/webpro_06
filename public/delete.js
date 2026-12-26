"use strict";

for (const button of document.querySelectorAll("button[data-delete]")) {
    button.addEventListener("click", async () => {
        const name = button.dataset.name || "この記録";
        if (!confirm(`${name}を削除しますか？\n削除した記録は元に戻せません。`)) {
            return;
        }

        button.disabled = true;
        try {
            const response = await fetch(button.dataset.delete, { method: "DELETE" });
            if (response.ok) {
                location.replace(button.dataset.return);
            } else {
                alert("削除できませんでした。一覧を開き直してください。");
            }
        } catch {
            alert("通信に失敗しました。接続を確認してください。");
        } finally {
            button.disabled = false;
        }
    });
}
