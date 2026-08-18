document.addEventListener('DOMContentLoaded', () => {
    let currentLang = 'ru';
    let diary = JSON.parse(localStorage.getItem('sfp_diary')) || [];
    let waterCurrent = parseInt(localStorage.getItem('sfp_water')) || 0;
    let measuresHistory = JSON.parse(localStorage.getItem('sfp_measures')) || [];
    
    // Переменные таймера
    let timerTime = 60;
    let timerRemaining = 60;
    let timerInterval = null;
    let isTimerRunning = false;

    // Полный словарь локализации
    const dictionary = {
        ru: {
            calcTitle: "⚡ Расчет параметров",
            genderLabel: "Пол", genderM: "Мужской", genderF: "Женский",
            ageLabel: "Возраст", heightLabel: "Рост (см)", weightLabel: "Вес (кг)",
            actLabel: "Активность", act1: "Минимальная (сидячая)", act2: "Низкая (1-3 тренировки)", act3: "Умеренная (3-5 тренировок)", act4: "Высокая (6-7 тренировок)",
            goalLabel: "Цель", goalCut: "Похудение / Рельеф", goalM: "Поддержание формы", goalGain: "Набор массы",
            calcBtn: "Рассчитать норму", targetKcal: "Целевые Калории:", targetMacros: "БЖУ (Белки/Жиры/Углеводы):",
            plateTitle: "🥗 Конструктор своего рациона", selectFood: "Выберите продукт", foodWeight: "Количество (г/шт)", addBtn: "+ Добавить",
            diaryTitle: "📋 Выбранные продукты за день", totalLabel: "Итого:", emptyMsg: "Список пуст. Добавьте продукты выше.",
            waterTitle: "💧 Трекер гидратации", waterReset: "Сброс",
            timerTitle: "⏱️ Таймер отдыха", timerStart: "Старт", timerPause: "Пауза",
            measureTitle: "📏 Замеры и динамика", mWeight: "Вес (кг)", mNeck: "Шея (см)", mChest: "Грудь (см)", mBiceps: "Бицепс (см)", mWaist: "Талия (см)", mHips: "Бедра (см)", saveMBtn: "Сохранить замеры",
            weeklyTitle: "📊 Еженедельный отчет", wPrev: "Вес на прошлой неделе (кг)", wCurr: "Текущий вес (кг)", wCheckBtn: "Анализировать прогресс",
            weeklyDown: "📉 Вес снизился на <strong>{diff} кг</strong>.<br>Отличная динамика! Если ваша цель — рельеф, сохраняйте текущую калорийность.",
            weeklyUp: "📈 Вес увеличился на <strong>+{diff} кг</strong>.<br>Если ваша цель — похудение, сократите дневной рацион на 100-150 ккал.",
            weeklyEqual: "⚖️ Вес не изменился (<strong>0.0 кг</strong>).<br>Чтобы продолжать прогресс, слегка увеличьте активность или снизьте калории."
        },
        kk: {
            calcTitle: "⚡ Параметрлерді есептеу",
            genderLabel: "Жынысы", genderM: "Ер", genderF: "Әйел",
            ageLabel: "Жасы", heightLabel: "Бойы (см)", weightLabel: "Салмағы (кг)",
            actLabel: "Белсенділік", act1: "Минималды (отырықшы)", act2: "Төмен (1-3 жаттығу)", act3: "Орташа (3-5 жаттығу)", act4: "Жоғары (6-7 жаттығу)",
            goalLabel: "Мақсаты", goalCut: "Салмақ тастау", goalM: "Форманы сақтау", goalGain: "Бұлшықет жинау",
            calcBtn: "Норманы есептеу", targetKcal: "Мақсат Калория:", targetMacros: "БЖУ (Нәрлі заттар):",
            plateTitle: "🥗 Тамақтану конструкторы", selectFood: "Өнімді таңдаңыз", foodWeight: "Мөлшері (г/дана)", addBtn: "+ Қосу",
            diaryTitle: "📋 Тәуліктік таңдалған өнімдер", totalLabel: "Жиынтығы:", emptyMsg: "Тізім бос. Өнімдерді жоғарыдан қосыңыз.",
            waterTitle: "💧 Су трекері", waterReset: "Өшіру",
            timerTitle: "⏱️ Демалыс таймері", timerStart: "Бастау", timerPause: "Кідіріс",
            measureTitle: "📏 Өлшемдер мен динамика", mWeight: "Салмақ (кг)", mNeck: "Мойын (см)", mChest: "Кеуде (см)", mBiceps: "Бицепс (см)", mWaist: "Бел (см)", mHips: "Жамбас (см)", saveMBtn: "Өлшемдерді сақтау",
            weeklyTitle: "📊 Есеп беру", wPrev: "Өткен аптадағы салмақ (кг)", wCurr: "Қазіргі салмақ (кг)", wCheckBtn: "Прогресті талдау",
            weeklyDown: "📉 Салмақ азайды: <strong>{diff} кг</strong>.<br>Тамаша динамика! Егер мақсатыңыз рельеф болса, калорияны өзгеріссіз ұстаңыз.",
            weeklyUp: "📈 Салмақ артты: <strong>+{diff} кг</strong>.<br>Егер мақсатыңыз салмақ тастау болса, тәуліктік калорияны 100-150 ккал-ға азайтыңыз.",
            weeklyEqual: "⚖️ Салмақ өзгеріссіз: <strong>0.0 кг</strong>.<br>Прогресс тоқтап қалмауы үшін белсенділікті арттырыңыз немесе калорияны сәл азайтыңыз."
        },
        en: {
            calcTitle: "⚡ Calculate Metrics",
            genderLabel: "Gender", genderM: "Male", genderF: "Female",
            ageLabel: "Age", heightLabel: "Height (cm)", weightLabel: "Weight (kg)",
            actLabel: "Activity", act1: "Sedentary", act2: "Light (1-3 workouts)", act3: "Moderate (3-5 workouts)", act4: "High (6-7 workouts)",
            goalLabel: "Goal", goalCut: "Fat Loss", goalM: "Maintain", goalGain: "Muscle Gain",
            calcBtn: "Calculate Norm", targetKcal: "Target Calories:", targetMacros: "Macros (P / F / C):",
            plateTitle: "🥗 Custom Meal Builder", selectFood: "Select Product", foodWeight: "Amount (g/pcs)", addBtn: "+ Add",
            diaryTitle: "📋 Daily Logged Foods", totalLabel: "Total:", emptyMsg: "Log is empty. Add products above.",
            waterTitle: "💧 Hydration Tracker", waterReset: "Reset",
            timerTitle: "⏱️ Rest Timer", timerStart: "Start", timerPause: "Pause",
            measureTitle: "📏 Measurements & Progress", mWeight: "Weight (kg)", mNeck: "Neck (cm)", mChest: "Chest (cm)", mBiceps: "Biceps (cm)", mWaist: "Waist (cm)", mHips: "Hips (cm)", saveMBtn: "Save Measurements",
            weeklyTitle: "📊 Weekly Report", wPrev: "Last week weight (kg)", wCurr: "Current weight (kg)", wCheckBtn: "Analyze Progress",
            weeklyDown: "📉 Weight decreased by <strong>{diff} kg</strong>.<br>Great progress! If your goal is cutting, keep current intake.",
            weeklyUp: "📈 Weight increased by <strong>+{diff} kg</strong>.<br>If your goal is weight loss, lower daily intake by 100-150 kcal.",
            weeklyEqual: "⚖️ Weight unchanged (<strong>0.0 kg</strong>).<br>To continue progress, slightly increase activity or lower calories."
        }
    };

    // Расширенная база продуктов
    const foodDatabase = [
        // Мясо и птица
        { id: 'chicken_breast', name: { ru: 'Куриная грудка (сырая)', kk: 'Тауық еті (шикі)', en: 'Chicken Breast (raw)' }, p: 23, f: 1.9, c: 0, kcal: 110 },
        { id: 'chicken_thigh', name: { ru: 'Куриное бедро (без кожи)', kk: 'Тауық саны (терідісіз)', en: 'Chicken Thigh (skinless)' }, p: 20, f: 8, c: 0, kcal: 152 },
        { id: 'beef_lean', name: { ru: 'Говядина нежирная', kk: 'Майсыз сиыр еті', en: 'Lean Beef' }, p: 20, f: 7, c: 0, kcal: 143 },
        { id: 'turkey_fillet', name: { ru: 'Филе индейки', kk: 'Күркетауық филесі', en: 'Turkey Fillet' }, p: 22, f: 1.5, c: 0, kcal: 104 },
        { id: 'minced_beef', name: { ru: 'Фарш говяжий', kk: 'Сиыр етінің фаршы', en: 'Minced Beef' }, p: 18, f: 14, c: 0, kcal: 218 },

        // Рыба и морепродукты
        { id: 'salmon', name: { ru: 'Лосось / Семга', kk: 'Албырт (Лосось)', en: 'Salmon' }, p: 20, f: 13, c: 0, kcal: 198 },
        { id: 'tuna_canned', name: { ru: 'Тунец в с/соку (1 банка ~160г)', kk: 'Тунец өз шырынында', en: 'Tuna in brine' }, p: 24, f: 1, c: 0, kcal: 106 },
        { id: 'white_fish', name: { ru: 'Минтай / Треска', kk: 'Минтай / Треска', en: 'Cod / Pollock' }, p: 17, f: 0.8, c: 0, kcal: 75 },
        { id: 'shrimp', name: { ru: 'Креветки', kk: 'Шаяндар (Креветки)', en: 'Shrimp' }, p: 20, f: 1, c: 0, kcal: 90 },

        // Крупы, каши и бобовые (сухой вес)
        { id: 'rice_white', name: { ru: 'Рис белый (сухой)', kk: 'Ақ күріш (құрғақ)', en: 'White Rice (dry)' }, p: 7, f: 0.6, c: 78, kcal: 345 },
        { id: 'rice_brown', name: { ru: 'Рис бурый (сухой)', kk: 'Қоңыр күріш (құрғақ)', en: 'Brown Rice (dry)' }, p: 7.5, f: 1.8, c: 72, kcal: 337 },
        { id: 'buckwheat', name: { ru: 'Гречка (сухая)', kk: 'Қарамық (құрғақ)', en: 'Buckwheat (dry)' }, p: 12.6, f: 3.3, c: 62, kcal: 313 },
        { id: 'oats', name: { ru: 'Овсянка (сухая)', kk: 'Сұлы жармасы (құрғақ)', en: 'Oats (dry)' }, p: 12, f: 6, c: 60, kcal: 350 },
        { id: 'pasta', name: { ru: 'Макароны тв. сортов (сухие)', kk: 'Макарон (құрғақ)', en: 'Pasta (dry)' }, p: 13, f: 1.5, c: 72, kcal: 350 },
        { id: 'lentils', name: { ru: 'Чечевица (сухая)', kk: 'Жасымық (құрғақ)', en: 'Lentils (dry)' }, p: 24, f: 1.5, c: 46, kcal: 300 },

        // Молочные продукты и яйца
        { id: 'eggs', name: { ru: 'Яйцо C1 (1 шт)', kk: 'Жұмыртқа C1 (1 дана)', en: 'Egg (1 pc)' }, p: 6.3, f: 5.3, c: 0.6, kcal: 74, isPiece: true },
        { id: 'egg_white', name: { ru: 'Яичный белок (1 шт)', kk: 'Жұмыртқа ақуызы (1 дана)', en: 'Egg White (1 pc)' }, p: 3.6, f: 0, c: 0.2, kcal: 17, isPiece: true },
        { id: 'cottage_0', name: { ru: 'Творог 0-1%', kk: 'Творог 0-1%', en: 'Cottage Cheese 0%' }, p: 18, f: 0.5, c: 3.3, kcal: 85 },
        { id: 'cottage_5', name: { ru: 'Творог 5%', kk: 'Творог 5%', en: 'Cottage Cheese 5%' }, p: 16, f: 5, c: 3, kcal: 121 },
        { id: 'greek_yogurt', name: { ru: 'Греческий йогурт 2%', kk: 'Грек йогурты 2%', en: 'Greek Yogurt 2%' }, p: 8, f: 2, c: 3.5, kcal: 64 },
        { id: 'milk_2_5', name: { ru: 'Молоко 2.5% (мл)', kk: 'Сүт 2.5% (мл)', en: 'Milk 2.5% (ml)' }, p: 3, f: 2.5, c: 4.7, kcal: 54 },
        { id: 'cheese_hard', name: { ru: 'Сыр твердый (Российский/Тилзитер)', kk: 'Қатты сыр', en: 'Hard Cheese' }, p: 25, f: 27, c: 0, kcal: 340 },

        // Орехи и масла
        { id: 'olive_oil', name: { ru: 'Масло оливковое/растительное (г)', kk: 'Зәйтүн / өсімдік майы', en: 'Olive Oil' }, p: 0, f: 100, c: 0, kcal: 899 },
        { id: 'butter', name: { ru: 'Масло сливочное 82.5%', kk: 'Сары май 82.5%', en: 'Butter 82.5%' }, p: 0.6, f: 82.5, c: 0.8, kcal: 748 },
        { id: 'peanut_butter', name: { ru: 'Арахисовая паста', kk: 'Арахис пастасы', en: 'Peanut Butter' }, p: 24, f: 50, c: 14, kcal: 590 },
        { id: 'almonds', name: { ru: 'Миндаль', kk: 'Бадам (Миндаль)', en: 'Almonds' }, p: 21, f: 49, c: 10, kcal: 575 },
        { id: 'walnuts', name: { ru: 'Грецкий орех', kk: 'Жаңғақ (Грецкий)', en: 'Walnuts' }, p: 15, f: 65, c: 7, kcal: 654 },

        // Фрукты и ягоды
        { id: 'banana', name: { ru: 'Банан (1 шт ~120г)', kk: 'Банан (1 дана)', en: 'Banana (1 pc)' }, p: 1.5, f: 0.2, c: 23, kcal: 105, isPiece: true },
        { id: 'apple', name: { ru: 'Яблоко (1 шт ~150г)', kk: 'Алма (1 дана)', en: 'Apple (1 pc)' }, p: 0.4, f: 0.4, c: 19, kcal: 78, isPiece: true },
        { id: 'avocado', name: { ru: 'Авокадо (1 шт ~150г)', kk: 'Авокадо (1 дана)', en: 'Avocado (1 pc)' }, p: 3, f: 22, c: 12, kcal: 240, isPiece: true },
        { id: 'berries', name: { ru: 'Ягоды (клубника/малина/черника)', kk: 'Жидектер', en: 'Berries' }, p: 1, f: 0.4, c: 10, kcal: 45 },

        // Хлеб и спортивное питание
        { id: 'bread_whole', name: { ru: 'Хлеб цельнозерновой (1 кусок ~35г)', kk: 'Дән наны (1 тілім)', en: 'Whole Wheat Bread (1 slice)' }, p: 3, f: 1, c: 15, kcal: 80, isPiece: true },
        { id: 'whey_protein', name: { ru: 'Протеин сывороточный (1 порция/черпак)', kk: 'Протеин (1 ожау)', en: 'Whey Protein (1 scoop)' }, p: 24, f: 1.5, c: 2, kcal: 120, isPiece: true }
    ];

    // Применение локализации
    function translateUI() {
        const t = dictionary[currentLang];
        document.getElementById('t-calc-title').textContent = t.calcTitle;
        document.getElementById('t-gender-label').textContent = t.genderLabel;
        document.getElementById('t-gender-m').textContent = t.genderM;
        document.getElementById('t-gender-f').textContent = t.genderF;
        document.getElementById('t-age-label').textContent = t.ageLabel;
        document.getElementById('t-height-label').textContent = t.heightLabel;
        document.getElementById('t-weight-label').textContent = t.weightLabel;
        document.getElementById('t-act-label').textContent = t.actLabel;
        document.getElementById('t-act-1').textContent = t.act1;
        document.getElementById('t-act-2').textContent = t.act2;
        document.getElementById('t-act-3').textContent = t.act3;
        document.getElementById('t-act-4').textContent = t.act4;
        document.getElementById('t-goal-label').textContent = t.goalLabel;
        document.getElementById('t-goal-cut').textContent = t.goalCut;
        document.getElementById('t-goal-m').textContent = t.goalM;
        document.getElementById('t-goal-gain').textContent = t.goalGain;
        document.getElementById('t-calc-btn').textContent = t.calcBtn;
        document.getElementById('t-target-kcal').textContent = t.targetKcal;
        document.getElementById('t-target-macros').textContent = t.targetMacros;
        document.getElementById('t-plate-title').textContent = t.plateTitle;
        document.getElementById('t-select-food').textContent = t.selectFood;
        document.getElementById('t-food-weight').textContent = t.foodWeight;
        document.getElementById('add-food-btn').textContent = t.addBtn;
        document.getElementById('t-diary-title').textContent = t.diaryTitle;
        document.getElementById('t-total-label').textContent = t.totalLabel;
        document.getElementById('t-water-title').textContent = t.waterTitle;
        document.getElementById('water-reset').textContent = t.waterReset;
        document.getElementById('t-timer-title').textContent = t.timerTitle;
        document.getElementById('timer-toggle').textContent = isTimerRunning ? t.timerPause : t.timerStart;
        document.getElementById('t-measure-title').textContent = t.measureTitle;
        document.getElementById('t-m-weight').textContent = t.mWeight;
        document.getElementById('t-m-neck').textContent = t.mNeck;
        document.getElementById('t-m-chest').textContent = t.mChest;
        document.getElementById('t-m-biceps').textContent = t.mBiceps;
        document.getElementById('t-m-waist').textContent = t.mWaist;
        document.getElementById('t-m-hips').textContent = t.mHips;
        document.getElementById('save-measures-btn').textContent = t.saveMBtn;
        document.getElementById('t-weekly-title').textContent = t.weeklyTitle;
        document.getElementById('t-w-prev').textContent = t.wPrev;
        document.getElementById('t-w-curr').textContent = t.wCurr;
        document.getElementById('check-weekly-btn').textContent = t.wCheckBtn;

        renderFoodDropdown();
        renderDiary();
    }

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentLang = btn.dataset.lang;
            translateUI();
        });
    });

    // 1. РАСЧЕТ ПАРАМЕТРОВ (КБЖУ)
    document.getElementById('calc-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const gender = document.querySelector('input[name="gender"]:checked').value;
        const age = parseInt(document.getElementById('age').value);
        const height = parseInt(document.getElementById('height').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const act = parseFloat(document.getElementById('activity').value);
        const goal = document.getElementById('goal').value;

        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        bmr += (gender === 'male') ? 5 : -161;

        let tdee = bmr * act;

        if (goal === 'cut') tdee -= 400;
        else if (goal === 'gain') tdee += 350;

        const targetKcal = Math.round(tdee);
        const protein = Math.round(weight * 2.0);
        const fat = Math.round(weight * 1.0);
        const carbs = Math.round(Math.max(0, (targetKcal - (protein * 4 + fat * 9)) / 4));

        document.getElementById('val-target-kcal').textContent = targetKcal;
        document.getElementById('val-target-macros').textContent = `${protein} / ${fat} / ${carbs}`;
        document.getElementById('target-summary').classList.remove('hidden');
    });

    // 2. ВЫБОР И ДОБАВЛЕНИЕ ПРОДУКТОВ
    function renderFoodDropdown() {
        const select = document.getElementById('food-dropdown');
        select.innerHTML = foodDatabase.map(item => {
            const unit = item.isPiece ? 'шт' : '100г';
            return `<option value="${item.id}">${item.name[currentLang]} (${item.kcal} ккал/${unit})</option>`;
        }).join('');
    }

    document.getElementById('add-food-btn').addEventListener('click', () => {
        const id = document.getElementById('food-dropdown').value;
        const amount = parseFloat(document.getElementById('food-amount').value);
        const food = foodDatabase.find(f => f.id === id);
        if (!food || !amount) return;

        const factor = food.isPiece ? amount : (amount / 100);
        diary.push({
            name: food.name[currentLang],
            amount: amount,
            isPiece: food.isPiece,
            kcal: Math.round(food.kcal * factor),
            p: Math.round(food.p * factor),
            f: Math.round(food.f * factor),
            c: Math.round(food.c * factor)
        });
        renderDiary();
    });

    function renderDiary() {
        const list = document.getElementById('diary-list');
        if (diary.length === 0) {
            list.innerHTML = `<div style="font-size:12px; color:#94a3b8;">${dictionary[currentLang].emptyMsg}</div>`;
            updateTotal(0, 0, 0, 0);
            return;
        }

        let tk = 0, tp = 0, tf = 0, tc = 0;
        list.innerHTML = diary.map((item, idx) => {
            tk += item.kcal; tp += item.p; tf += item.f; tc += item.c;
            return `
                <div class="diary-item">
                    <div><strong>${item.name}</strong> (${item.amount}${item.isPiece ? ' шт' : ' г'})</div>
                    <div>
                        <span style="color:#00ff88; font-weight:700; margin-right:8px;">${item.kcal} ккал</span>
                        <button onclick="removeDiary(${idx})">✕</button>
                    </div>
                </div>
            `;
        }).join('');
        updateTotal(tk, tp, tf, tc);
        localStorage.setItem('sfp_diary', JSON.stringify(diary));
    }

    window.removeDiary = function(i) {
        diary.splice(i, 1);
        renderDiary();
    };

    function updateTotal(k, p, f, c) {
        document.getElementById('total-kcal').textContent = k;
        document.getElementById('total-p').textContent = p;
        document.getElementById('total-f').textContent = f;
        document.getElementById('total-c').textContent = c;
    }

    // 3. ВОДНЫЙ ТРЕКЕР
    function updateWaterDisplay() {
        document.getElementById('water-current').textContent = waterCurrent;
        localStorage.setItem('sfp_water', waterCurrent);
    }

    document.querySelectorAll('.water-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            waterCurrent += parseInt(btn.dataset.ml);
            updateWaterDisplay();
        });
    });

    document.getElementById('water-reset').addEventListener('click', () => {
        waterCurrent = 0;
        updateWaterDisplay();
    });

    // 4. ТАЙМЕР ОТДЫХА
    function formatTime(s) {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    function updateTimerDisplay() {
        document.getElementById('timer-display').textContent = formatTime(timerRemaining);
    }

    document.querySelectorAll('.timer-set-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            clearInterval(timerInterval);
            isTimerRunning = false;
            timerTime = parseInt(btn.dataset.time);
            timerRemaining = timerTime;
            updateTimerDisplay();
            document.getElementById('timer-toggle').textContent = dictionary[currentLang].timerStart;
        });
    });

    document.getElementById('timer-toggle').addEventListener('click', () => {
        if (isTimerRunning) {
            clearInterval(timerInterval);
            isTimerRunning = false;
            document.getElementById('timer-toggle').textContent = dictionary[currentLang].timerStart;
        } else {
            isTimerRunning = true;
            document.getElementById('timer-toggle').textContent = dictionary[currentLang].timerPause;
            timerInterval = setInterval(() => {
                if (timerRemaining > 0) {
                    timerRemaining--;
                    updateTimerDisplay();
                } else {
                    clearInterval(timerInterval);
                    isTimerRunning = false;
                    document.getElementById('timer-toggle').textContent = dictionary[currentLang].timerStart;
                    alert('⏱️ Время отдыха истекло!');
                }
            }, 1000);
        }
    });

    document.getElementById('timer-reset').addEventListener('click', () => {
        clearInterval(timerInterval);
        isTimerRunning = false;
        timerRemaining = timerTime;
        updateTimerDisplay();
        document.getElementById('timer-toggle').textContent = dictionary[currentLang].timerStart;
    });

    // 5. РАСШИРЕННЫЕ ЗАМЕРЫ И CHART.JS
    const ctx = document.getElementById('progressChart').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: measuresHistory.map(m => m.date),
            datasets: [
                { label: 'Вес (кг)', data: measuresHistory.map(m => m.weight), borderColor: '#00ff88', tension: 0.2 },
                { label: 'Талия (см)', data: measuresHistory.map(m => m.waist), borderColor: '#00e5ff', tension: 0.2 },
                { label: 'Бицепс (см)', data: measuresHistory.map(m => m.biceps), borderColor: '#ff9f1c', tension: 0.2 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } }
            },
            plugins: { legend: { labels: { color: '#f8fafc' } } }
        }
    });

    document.getElementById('save-measures-btn').addEventListener('click', () => {
        const w = parseFloat(document.getElementById('m-weight').value);
        if (!w) return;

        const entry = {
            date: new Date().toLocaleDateString(),
            weight: w,
            neck: parseFloat(document.getElementById('m-neck').value) || 0,
            chest: parseFloat(document.getElementById('m-chest').value) || 0,
            biceps: parseFloat(document.getElementById('m-biceps').value) || 0,
            waist: parseFloat(document.getElementById('m-waist').value) || 0,
            hips: parseFloat(document.getElementById('m-hips').value) || 0
        };

        measuresHistory.push(entry);
        localStorage.setItem('sfp_measures', JSON.stringify(measuresHistory));

        chart.data.labels.push(entry.date);
        chart.data.datasets[0].data.push(entry.weight);
        chart.data.datasets[1].data.push(entry.waist);
        chart.data.datasets[2].data.push(entry.biceps);
        chart.update();

        document.querySelectorAll('.measure-grid input').forEach(input => input.value = '');
    });

    // 6. ЕЖЕНЕДЕЛЬНЫЙ ОТЧЕТ И АНАЛИЗ
    document.getElementById('check-weekly-btn').addEventListener('click', () => {
        const prev = parseFloat(document.getElementById('w-weight-prev').value);
        const curr = parseFloat(document.getElementById('w-weight-curr').value);
        const statusDiv = document.getElementById('weekly-status');
        const t = dictionary[currentLang];

        if (!prev || !curr) return;

        const diff = (curr - prev).toFixed(1);
        let template = "";

        if (diff < 0) {
            template = t.weeklyDown;
        } else if (diff > 0) {
            template = t.weeklyUp;
        } else {
            template = t.weeklyEqual;
        }

        statusDiv.innerHTML = template.replace('{diff}', Math.abs(diff));
        statusDiv.classList.remove('hidden');
    });

    // Инициализация
    translateUI();
    updateWaterDisplay();
    updateTimerDisplay();
});