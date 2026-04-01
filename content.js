let isAutoScrollEnabled = true;
let lastScrollTime = 0;
let globalObserver = null;

// Khởi tạo state từ storage
chrome.storage.sync.get(['isAutoScrollEnabled'], (result) => {
    isAutoScrollEnabled = result.isAutoScrollEnabled !== false; // mặc định bật
    if (isAutoScrollEnabled) {
        startAutoScroll();
    }
});

// Lắng nghe thay đổi từ popup
chrome.storage.onChanged.addListener((changes) => {
    if (changes.isAutoScrollEnabled) {
        isAutoScrollEnabled = changes.isAutoScrollEnabled.newValue;
        if (isAutoScrollEnabled) {
            startAutoScroll();
            console.log("✅ TikTok Auto Scroll đã được BẬT");
        } else {
            stopAutoScroll();
            console.log("🛑 TikTok Auto Scroll đã TẮT");
        }
    }
});

function getActiveVideo() {
    // Selector mạnh hơn cho video đang hiển thị chính trên TikTok web
    return document.querySelector('video[playsinline]:not([hidden])') ||
           [...document.querySelectorAll('video')]
               .find(v => {
                   const rect = v.getBoundingClientRect();
                   return rect.top >= -100 && rect.bottom <= window.innerHeight + 100;
               });
}

function goNext() {
    if (!isAutoScrollEnabled) return;
    
    // Tránh spam cuộn quá nhiều lần trong thời gian ngắn (tối thiểu 2 giây giữa các lần)
    const now = Date.now();
    if (now - lastScrollTime < 2000) return;
    lastScrollTime = now;
    
    // Cách scroll mượt và đáng tin cậy hơn trên TikTok
    const nextButton = document.querySelector('[data-e2e="arrow-right"]') || 
                      document.querySelector('button[aria-label="Next"]') ||
                      document.querySelector('[data-e2e="video-switch-next"]');
                      
    if (nextButton) {
        nextButton.click();
    } else {
        // Fallback: scroll xuống 1 màn hình
        window.scrollBy({
            top: window.innerHeight - 100, // bớt 100px để tránh lỗi
            behavior: "smooth"
        });
    }
}

function setup(video) {
    if (!video || video.dataset.tiktokAutoScrollBound) return;
    video.dataset.tiktokAutoScrollBound = "true";

    const handleTimeUpdate = () => {
        if (!isAutoScrollEnabled) return;
        if (video.duration && video.currentTime >= video.duration - 0.5) { // 0.5 giây cho chắc ăn hơn thay vì 0.8
            console.log("TikTok auto scroll: Video gần hết → chuyển tiếp");
            goNext();
        }
    };

    const handleEnded = () => {
        if (!isAutoScrollEnabled) return;
        console.log("TikTok auto scroll: Video ended → chuyển tiếp");
        goNext();
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleEnded);
}

function startAutoScroll() {
    if (globalObserver) return; // Đã chạy rồi thì bỏ qua

    globalObserver = new MutationObserver(() => {
        if (!isAutoScrollEnabled) return;
        const video = getActiveVideo();
        if (video) setup(video);
    });

    globalObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: false
    });

    // Kích hoạt luôn cho video đầu tiên hiện tại
    const initialVideo = getActiveVideo();
    if (initialVideo) setup(initialVideo);
    
    console.log("✅ TikTok Auto Scroll extension đang theo dõi video");
}

function stopAutoScroll() {
    if (globalObserver) {
        globalObserver.disconnect();
        globalObserver = null;
    }
}

// Chạy lần đầu phòng hờ đã load xong DOM
setTimeout(() => {
    if (isAutoScrollEnabled) {
        startAutoScroll();
    }
}, 1500);
