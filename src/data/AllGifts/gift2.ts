export const gift2 = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500&display=swap" rel="stylesheet">
    <style>
        body, html { 
            margin: 0; padding: 0; width: 100%; height: 100%; 
            display: flex; justify-content: center; align-items: center; 
            background-color: #FFFDD0; overflow: hidden; 
            font-family: 'Quicksand', sans-serif;
            text-transform: lowercase;
        }
        .container { 
            position: relative; display: flex; justify-content: center; 
            align-items: center; width: 100vw; height: 100vh; 
        }
        .heart-svg { 
            width: 100px; height: 100px; fill: #FFC0CB; 
            transform: scale(0); 
            /* Büyüme hızını biraz daha dengeledim: 15 saniye */
            animation: ultraGrow 15s forwards ease-in-out; 
            z-index: 1; 
        }
        @keyframes ultraGrow { 
            0% { transform: scale(0); fill: #FFC0CB; } 
            15% { fill: #D21F3C; } 
            60% { fill: #A01020; } 
            100% { transform: scale(80); fill: #610C04; } 
        }

        /* İlk Mesaj Ayarları */
        .message-1 { 
            position: absolute; z-index: 10; 
            color: #FFD1DC; text-align: center; width: 80%; max-width: 400px; 
            font-size: 16px; line-height: 1.6; opacity: 0; 
            /* 10. saniyede gelir, 16. saniyede kaybolur */
            animation: firstFade 6s forwards 10s; 
            text-shadow: 1px 1px 4px rgba(0,0,0,0.3); 
        }

        /* İkinci Sürpriz Mesaj Ayarları */
        .message-2 { 
            position: absolute; z-index: 11; 
            color: #FFD1DC; text-align: center; width: 80%;
            font-size: 18px; opacity: 0; 
            /* İlk yazı bittikten sonra, 17. saniyede gelir */
            animation: secondFade 5s forwards 17s; 
            text-shadow: 1px 1px 4px rgba(0,0,0,0.3); 
        }

        @keyframes firstFade { 
            0% { opacity: 0; }
            20% { opacity: 1; }
            80% { opacity: 1; }
            100% { opacity: 0; } 
        }

        @keyframes secondFade { 
            0% { opacity: 0; transform: scale(0.9); }
            100% { opacity: 1; transform: scale(1); } 
        }
    </style>
</head>
<body>
    <div class="container">
        <svg class="heart-svg" viewBox="0 0 32 29.6">
            <path d="M23.6,0c-3.4,0-6.3,2.7-7.6,5.6C14.7,2.7,11.8,0,8.4,0C3.8,0,0,3.8,0,8.4c0,9.4,9.5,11.9,16,21.2 c6.1-9.3,16-12.1,16-21.2C32,3.8,28.2,0,23.6,0z"/>
        </svg>

        <div class="message-1">
            her gün senin için daha çok yer ayırdığım kalbimi seninle doldururken ben,<br>
            biz de birlikte büyüyelim, bebeğim birlikte gülelim hep olur mu?<br><br>
            seni seviyorum, çok seviyorum ben. seni tanıdığım için çok mutluyum ıwwww (⁠/⁠･⁠ω⁠･⁠(⁠-⁠ω⁠-⁠)
        </div>

        <div class="message-2">
            horhoruuum beniiim eheheheehhhh :)
        </div>
    </div>
</body>
</html>
`