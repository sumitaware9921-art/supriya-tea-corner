# Supriya Tea Corner Android starter

हा Customer + Owner Android app चा starter source आहे; हा अजून signed APK नाही.

## Android APK तयार करण्यासाठी
1. संगणकावर Node.js LTS आणि Android Studio install करा.
2. या folder मध्ये terminal उघडून `npm install` चालवा.
3. `npm run build` चालवा.
4. `npx cap add android` चालवा.
5. `npx cap sync android` चालवा.
6. `npx cap open android` चालवा.
7. Android Studio मध्ये Build > Build Bundle(s) / APK(s) > Build APK(s) निवडा.

## Firebase मध्ये आवश्यक सेटअप
- Authentication > Sign-in method > Email/Password सक्षम करा.
- Authentication मध्ये दुकान मालकाचे खाते तयार करा.
- Firestore Security Rules सुरक्षितपणे सेट करा. खुले test rules वापरू नका.
- सध्याचा menu loader `Products` collection वाचतो; fields `Name/Price/Category/Available` किंवा lowercase पर्याय स्वीकारतो.
- नवीन ग्राहक ऑर्डर्स `orders` collection मध्ये लिहितो.

## मर्यादा
- हा starter UI + Firebase connection skeleton आहे; production-ready APK नाही.
- Admin dashboard सध्या ऑर्डर वाचतो; status update, sales report, inventory आणि admin authorization rules पुढील टप्प्यात करावे लागतील.
- UPI पर्याय सध्या फक्त payment preference आहे; gateway किंवा automatic payment verification जोडलेले नाही.
- Firebase web config ही client config आहे. Service Account private key कधीही app मध्ये ठेवू नका.
