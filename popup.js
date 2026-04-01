document.addEventListener('DOMContentLoaded', () => {
    const toggleSwitch = document.getElementById('toggleSwitch');
    const statusText = document.getElementById('statusText');

    // Load trạng thái từ storage, mặc định là true
    chrome.storage.sync.get(['isAutoScrollEnabled'], (result) => {
        const isEnabled = result.isAutoScrollEnabled !== false;
        toggleSwitch.checked = isEnabled;
        updateStatusText(isEnabled);
    });

    // Bắt sự kiện người dùng thay đổi trạng thái
    toggleSwitch.addEventListener('change', (e) => {
        const isEnabled = e.target.checked;
        chrome.storage.sync.set({ isAutoScrollEnabled: isEnabled }, () => {
            updateStatusText(isEnabled);
        });
    });

    function updateStatusText(isEnabled) {
        statusText.textContent = isEnabled ? 'BẬT' : 'TẮT';
        statusText.style.color = isEnabled ? '#fe2c55' : '#888';
    }
});
