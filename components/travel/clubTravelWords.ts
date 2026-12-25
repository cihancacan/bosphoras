import type {TravelLocale} from '@/lib/travel/i18n';
// public price, club price, discover, closed, eligible stays, sign-in explanation, return, support
export const clubTravelWords:Record<TravelLocale,readonly [string,string,string,string,string,string,string,string]>={
 fr:['Prix public','Prix Club','Découvrir le Club','Les adhésions ne sont pas encore ouvertes.','Des tarifs réservés aux membres sur les hôtels éligibles.','Connectez-vous pour associer votre pass à votre compte.','Reprendre ma recherche','Aide Club'],
 en:['Public price','Club price','Discover the Club','Membership sales are not open yet.','Member rates on eligible hotels.','Sign in to link your pass to your account.','Resume my search','Club help'],
 de:['Öffentlicher Preis','Club-Preis','Club entdecken','Mitgliedschaften sind noch nicht verfügbar.','Mitgliederpreise für teilnehmende Hotels.','Melden Sie sich an, um Ihren Pass zu verknüpfen.','Suche fortsetzen','Club-Hilfe'],
 tr:['Genel fiyat','Club fiyatı','Club’ı keşfet','Üyelik satışları henüz açık değil.','Uygun otellerde üyelere özel fiyatlar.','Pass kodunuzu hesabınıza bağlamak için giriş yapın.','Aramama dön','Club desteği'],
 ru:['Открытая цена','Цена Club','Узнать о Club','Продажа членства пока закрыта.','Цены для участников в доступных отелях.','Войдите, чтобы привязать пропуск к аккаунту.','Продолжить поиск','Помощь Club'],
 ar:['السعر العام','سعر النادي','اكتشف النادي','الاشتراكات غير متاحة بعد.','أسعار للأعضاء في الفنادق المؤهلة.','سجّل الدخول لربط رمز العضوية بحسابك.','متابعة البحث','مساعدة النادي'],
 es:['Precio público','Precio Club','Descubrir el Club','Las altas aún no están abiertas.','Precios para socios en hoteles elegibles.','Inicia sesión para vincular tu pase a tu cuenta.','Retomar mi búsqueda','Ayuda del Club'],
 it:['Prezzo pubblico','Prezzo Club','Scopri il Club','Le iscrizioni non sono ancora aperte.','Prezzi per i soci negli hotel idonei.','Accedi per associare il pass al tuo account.','Riprendi la ricerca','Assistenza Club'],
 pt:['Preço público','Preço Club','Descobrir o Club','As adesões ainda não estão abertas.','Preços para membros nos hotéis elegíveis.','Inicie sessão para associar o passe à sua conta.','Retomar pesquisa','Ajuda Club'],
 zh:['公开价格','会员价格','了解会员俱乐部','会员暂未开放购买。','符合条件的酒店提供会员专享价。','请登录以关联您的会员通行证。','继续我的搜索','会员帮助']
};
