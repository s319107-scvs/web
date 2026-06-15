/**
 * 玩偶星球 - 核心前端動態邏輯 Script
 */

// ==========================================
// 1. 購物車核心儲存與跨頁讀取渲染功能
// ==========================================

// 核心儲存函式：把商品資料寫入瀏覽器 LocalStorage
function saveToCartStorage(name, price, qty) {
    let cart = JSON.parse(localStorage.getItem("planet_cart")) || [];
    
    // 檢查購物車內是否已存在相同的商品
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.qty += qty; // 存在就將數量累加
    } else {
        cart.push({ name: name, price: price, qty: qty }); // 不存在就新增一筆
    }
    
    localStorage.setItem("planet_cart", JSON.stringify(cart));
}

// 基本加入購物車（首頁或夾娃娃遊戲專用，數量預設 1）
function addToCart(productName, price) {
    saveToCartStorage(productName, price, 1);
    alert(`🛒 已將【${productName}】成功加入購物車！\n金額：NT$ ${price}`);
}

/**
 * ✨ 安全修正：控制商品分類頁面（第 3~6 頁）+- 數量的點擊函式
 * 完全還原回原本最原汁原味的邏輯。
 * @param {string} inputId - 該商品對應的輸入框 ID
 * @param {number} amount - 變更數量（1 為加、-1 為減）
 */
function changeQty(inputId, amount) {
    const qtyInput = document.getElementById(inputId);
    if (!qtyInput) return; // 防呆：如果找不到該輸入框則不執行

    let currentQty = parseInt(qtyInput.value, 10);
    
    // 如果輸入框內不是有效數字，預設回 1
    if (isNaN(currentQty)) {
        currentQty = 1;
    }

    // 計算新數量並限制最少購買 1 隻
    let newQty = currentQty + amount;
    if (newQty < 1) {
        newQty = 1;
    }

    // 將新數量渲染回畫面上
    qtyInput.value = newQty;
}

// 商品分類頁面（第 3~6 頁）專用，帶有數量增減的加入購物車功能
function addToCartWithQty(productName, price, inputId) {
    const qtyInput = document.getElementById(inputId);
    let qty = 1;
    
    if (qtyInput) {
        qty = parseInt(qtyInput.value, 10);
        if (isNaN(qty) || qty < 1) {
            qty = 1;
        }
    }
    
    const totalPrice = price * qty;
    
    // 將商品儲存到本地儲存區
    saveToCartStorage(productName, price, qty);
    
    alert(`🛒 已將【${productName}】成功加入購物車！\n單價：NT$ ${price}\n數量：${qty} 隻\n總計金額：NT$ ${totalPrice}`);
}

// 動態渲染購物車頁面表格（給 shopping.html 專用）
function renderCartPage() {
    const cartTableBody = document.getElementById("cart-table-body");
    const cartTotalElement = document.getElementById("cart-total");
    const emptyMsg = document.getElementById("cart-empty-msg");
    const cartContent = document.getElementById("cart-content-zone");

    if (!cartTableBody) return; // 防呆：如果不是在購物車頁面就不執行

    let cart = JSON.parse(localStorage.getItem("planet_cart")) || [];

    // 如果購物車裡沒有東西
    if (cart.length === 0) {
        if (emptyMsg) emptyMsg.classList.remove("d-none");
        if (cartContent) cartContent.classList.add("d-none");
        return;
    }

    // 如果購物車有商品，切換顯示區塊
    if (emptyMsg) emptyMsg.classList.add("d-none");
    if (cartContent) cartContent.classList.remove("d-none");

    cartTableBody.innerHTML = ""; // 清空舊有的表格結構
    let grandTotal = 0;

    // 迴圈跑出每一筆購買商品
    cart.forEach((item, index) => {
        let itemTotal = item.price * item.qty;
        grandTotal += itemTotal;

        let row = `
            <tr>
                <td class="align-middle fw-bold">${item.name}</td>
                <td class="align-middle">NT$ ${item.price}</td>
                <td class="align-middle">${item.qty}</td>
                <td class="align-middle text-danger fw-bold">NT$ ${itemTotal}</td>
                <td class="align-middle">
                    <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${index})">刪除</button>
                </td>
            </tr>
        `;
        cartTableBody.innerHTML += row;
    });

    if (cartTotalElement) {
        cartTotalElement.innerText = grandTotal;
    }
}

// 移除購物車中的特定單項商品
function removeFromCart(index) {
    let cart = JSON.parse(localStorage.getItem("planet_cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("planet_cart", JSON.stringify(cart));
    renderCartPage(); // 重新渲染畫面
}

// 清空全部購物車內容
function clearCart() {
    if (confirm("確定要清空購物車嗎？")) {
        localStorage.removeItem("planet_cart");
        renderCartPage(); // 重新渲染畫面
    }
}

// 前往結帳功能：結帳完畢後自動清空購物車
function checkoutCart() {
    alert("🚀 感謝您的購買！作業模擬結帳成功！");
    localStorage.removeItem("planet_cart");
    renderCartPage(); // 結帳後重新整理網頁顯示狀態為空
}


// ==========================================
// 2. 夾娃娃機遊戲核心邏輯（第 8 頁專用）
// ==========================================
const prizePool = [
    { name: "星河極光泰 Teddy Bear", icon: "🧸", price: 190, desc: "宇宙射線照耀下的夢幻色澤，超人氣絕版品！" },
    { name: "超萌間諜 Anya ", icon: "🎀", price: 150, desc: "帶著迷之微笑的安妮亞，好像在笑你抓得好？" },
    { name: "聖誕麋鹿暖手枕", icon: "🦌", price: 120, desc: "紅鼻子的溫暖陪伴，抱起來非常有厚實感！" }
];

let currentGamePrize = null;
let currentClawLeft = 50;  // 🎮 修正的核心：這是一個全域變數，控制並記憶天車水平移動位置

// 控制天車左右平滑移動（✨ 核心修正：函式內部不再重複定義 currentClawLeft 變數）
function moveClaw(direction) {
    const claw = document.getElementById('game-claw');
    const statusText = document.getElementById('game-status');
    const startBtn = document.getElementById('start-game-btn');
    
    if (startBtn && startBtn.disabled) return; // 下爪期間禁止移動

    if (direction === 'left') {
        currentClawLeft -= 8; // 水平移動間距
        if (currentClawLeft < 8) currentClawLeft = 8; // 靠左邊界限制
    } else if (direction === 'right') {
        currentClawLeft += 8;
        if (currentClawLeft > 92) currentClawLeft = 92; // 靠右邊界限制
    }

    if (claw) {
        claw.style.left = currentClawLeft + '%'; // 使用百分比記憶水平位置
    }
    if (statusText) {
        statusText.innerText = `🌸 瞄準中... 當前天車位置：[ ${currentClawLeft}% ]`;
    }
}

function startClawGame() {
    const btn = document.getElementById('start-game-btn');
    const statusText = document.getElementById('game-status');
    const claw = document.getElementById('game-claw');
    
    if (!btn || !statusText || !claw) return;

    btn.disabled = true; // 禁用下爪按鈕
    statusText.innerText = "🎈 機器啟動！小爪子正在往下伸長囉...";
    statusText.style.color = "#ff4d6d";

    claw.style.height = "250px"; 

    setTimeout(() => {
        statusText.innerText = "✨ 晃呀晃...正在努力抓緊玩偶！";
        
        setTimeout(() => {
            claw.style.height = "75px"; 
            
            setTimeout(() => {
                const isWin = Math.random() < 0.6; 
                
                document.getElementById('result-default').classList.add('d-none');
                const resultZone = document.getElementById('result-zone');
                resultZone.classList.remove('d-none');

                if (isWin) {
                    const randomIndex = Math.floor(Math.random() * prizePool.length);
                    currentGamePrize = prizePool[randomIndex];

                    document.getElementById('result-title').innerHTML = "🎉 恭喜你！天降好運夾到了！";
                    document.getElementById('result-title').className = "fw-bold mb-3 text-success";
                    
                    const iconBox = document.getElementById('won-prize-icon');
                    if (iconBox) iconBox.innerText = currentGamePrize.icon;
                    
                    document.getElementById('won-prize-name').innerText = currentGamePrize.name;
                    document.getElementById('won-prize-desc').innerText = currentGamePrize.desc;
                    document.getElementById('won-prize-price').innerText = currentGamePrize.price;
                    document.getElementById('won-prize-price-container').classList.remove('d-none');
                    
                    const cartBtn = document.getElementById('game-cart-btn');
                    cartBtn.style.display = "inline-block";
                    cartBtn.onclick = function() {
                        addToCart(currentGamePrize.name, currentGamePrize.price);
                    };

                    statusText.innerText = `🥳 太棒了！成功帶走了【${currentGamePrize.name}】！`;

                } else {
                    currentGamePrize = null;
                    document.getElementById('result-title').innerHTML = "❌ 啊，差一點點就成功了！";
                    document.getElementById('result-title').className = "fw-bold mb-3 text-danger";
                    
                    const iconBox = document.getElementById('won-prize-icon');
                    if (iconBox) iconBox.innerText = "💨";
                    
                    document.getElementById('won-prize-name').innerText = "空手而歸";
                    document.getElementById('won-prize-desc').innerText = "小玩偶悄悄溜走了... 不要氣餒，再試一次吧！";
                    document.getElementById('won-prize-price-container').classList.add('d-none');
                    document.getElementById('game-cart-btn').style.display = "none"; 

                    statusText.innerText = "😢 哎呀，爪子不小心鬆開了。";
                }

                btn.disabled = false; // 恢復下爪按鈕
                btn.innerText = "🌸 再夾一次！";
            }, 1000);

        }, 1200);

    }, 1000); 
}

function resetGame() {
    const btn = document.getElementById('start-game-btn');
    const statusText = document.getElementById('game-status');
    const claw = document.getElementById('game-claw');
    
    currentClawLeft = 50; 
    if (claw) {
        claw.style.left = '50%'; // 重置天車到中央
        claw.style.height = '75px';
    }

    if (btn && statusText) {
        btn.disabled = false;
        btn.innerText = "🌸 下爪囉 !";
        statusText.innerText = "歡迎光臨！請點擊下方橡木按鈕調整位置吧 ♪";
        statusText.style.color = "";
    }
    
    document.getElementById('result-default').classList.remove('d-none');
    document.getElementById('result-zone').classList.add('d-none');
}


// ==========================================
// 3. 聯絡表單送出邏輯與創意彈窗（第 10 頁專用）
// ==========================================
function handleFormSubmit(event) {
    event.preventDefault();

    const name = document.getElementById('userName').value;
    const gender = document.getElementById('userGender').value;

    let replyMessage = "";

    if (gender === "生理男") {
        replyMessage = `哈囉 ${name} 先生！我們已收到您的訊息。外星客服團隊將以光速審閱您的留言，並盡快回信至您的信箱！`;
    } else if (gender === "生理女") {
        replyMessage = `嗨 ${name} 小姐！非常感謝您的珍貴意見。玩偶星球的小精靈們已經把您的話記錄下來囉，我們會盡快與您聯絡！`;
    } else if (gender === "非人類") {
        replyMessage = `👽 嗶嗶嗶！偵測到來自未知星系的【非人類】訪客 ${name}！\n\n感謝您跨越銀河系傳來訊息，玩偶星球最高指揮官已收到您的電波，我們將會派遣專屬飛碟（或魔法信使）回覆您！`;
    } else {
        replyMessage = `感謝 ${name} 的留言，我們已成功收到您的聯絡資訊！`;
    }

    alert(`🚀 傳送成功！\n\n${replyMessage}`);
    document.getElementById('contactForm').reset();
}


// ==========================================
// 4. 初始化全頁面載入監聽事件
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
    
    // ---- 啟動購物車資料動態渲染 ----
    renderCartPage();

    // ---- ✨ 訪客瀏覽人次自動累加功能 (絕對絕對不碰外部計數器邏輯，純 LocalStorage 處理) ----
    const visitorCountElement = document.getElementById("visitor-count");
    if (visitorCountElement) {
        let currentCount = localStorage.getItem("web_visitor_num");
        
        if (currentCount === null || isNaN(parseInt(currentCount, 10)) || parseInt(currentCount, 10) < 100) {
            currentCount = 100;
        } else {
            currentCount = parseInt(currentCount, 10) + 1;
        }
        
        localStorage.setItem("web_visitor_num", currentCount);
        
        let formattedCount = String(currentCount).padStart(6, '0');
        visitorCountElement.innerText = formattedCount;
    }

    // ---- 廣告輪播圖強制自動播放設定 ----
    const heroCarouselElement = document.getElementById("heroCarousel");
    if (heroCarouselElement && typeof bootstrap !== "undefined") {
        new bootstrap.Carousel(heroCarouselElement, {
            interval: 3000,
            ride: "carousel",
            wrap: true
        });
    }
});