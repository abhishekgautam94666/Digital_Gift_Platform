// Images: put the sticker files in  public/templates/panda-miss-you/
const IMG = '/templates/panda-miss-you/';

const defaultPandaMissYouData = {
    recipientName: 'Jaan',
    senderName: 'Tumhara Panda',

    theme: {
        primary: '#ff8fab',   // pink
        secondary: '#c9b6ff', // lavender
        text: '#5a3e36',      // cocoa brown
        bg: '#fdf4ff',
    },

    images: {
        sadCry: IMG + 'sad-cry.png',
        rainCry: IMG + 'rain-cry.png',
        hugBear: IMG + 'hug-bear.png',
        rideBear: IMG + 'ride-bear.png',
        chuKiss: IMG + 'chu-kiss.png',
        smile: IMG + 'smile.png',
        heart: IMG + 'heart.png',
        hugWhite: IMG + 'hug-white.png',
        cheekKiss: IMG + 'cheek-kiss.png',
        kissPurple: IMG + 'kiss-purple.png',
        envelope: IMG + 'envelope.png',
        moon: IMG + 'moon.jpg',
        stickSad: IMG + 'stick-sad.png',
        sleeping: IMG + 'sleeping.png',
        meditate: IMG + 'meditate.png',
    },

    intro: {
        subtitle: "ek chhota sa panda tumhe kuch batana chahta hai...",
        buttonText: "Suno na 🐼",
    },


    rain: {
        title: 'yahan baarish ho rahi hai...',
        subtitle: '...kyunki tum paas nahi ho 🥺',
        hint: 'Badal pe 3 baar tap karke baarish roko',
    },

    tears: {
        title: 'Panda ro raha hai...',
        hint: 'Har aansu pe tap karke pocho 💧',
        doneText: 'Bas tumhara naam suna aur smile aa gayi 😊',
    },

    memories: {
        title: 'Tumhare saath wale pal',
        hint: 'Card pe tap karo',
        items: [
            { image: 'hugBear', caption: 'Woh tight wali jhappi 🤗' },
            { image: 'chuKiss', caption: 'Tumhari chu~ wali pappi 😚' },
            { image: 'rideBear', caption: 'Tumhe pareshan karna, mera favourite kaam 😜' },
            { image: 'cheekKiss', caption: 'Gaal pe wali sweet si kissi 💕' },
            { image: 'hugWhite', caption: 'Bas aise hi chipak ke rehna hai 🥹' },
        ],
    },

    meter: {
        title: 'Kitna miss karta hoon tumhe?',
        hint: 'Button daba ke rakho',
        holdText: 'Daba ke rakho 🫶',
        doneText: 'Meter hi toot gaya! Itna saara ∞',
    },

    letter: {
        hint: 'Seal pe tap karke letter kholo',
        body:
            'Pata hai, tumhare bina din bahut lamba lagta hai. Har cute cheez dekh ke sabse pehle tumhari yaad aati hai. Jaldi aa jao na, tumhara panda wait kar raha hai... 🐼💌',
    },

    night: {
        title: 'Har raat chaand ko tumhari baatein sunata hoon',
        hint: '3 taaron pe tap karke wish maango ✨',
        wishText: 'Wish: jaldi tumse milna aur kabhi na jaana 💜',
    },

    final: {
        title: 'I miss you sooo much!',
        message: 'Ek hug bhej do na, panda ko bahut zaroorat hai 🥺',
        buttonText: 'Hug bhejo 🤗',
        afterText: 'Hug mil gaya! Ab panda khush hai 💗',
    },
};

export default defaultPandaMissYouData;
