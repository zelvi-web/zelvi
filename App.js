import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, Platform, Pressable, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, View, useWindowDimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const COLORS = {
  bg: '#F7F4EE', paper: '#FFFEFB', white: '#FFFFFF', ink: '#292821',
  muted: '#8C887E', line: '#E9E3D8', beige: '#E9DFD0', sand: '#D8C6AD',
  dark: '#665744', soft: '#F1ECE3', green: '#78836D', red: '#B66B5B'
};
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const copy = {
  es: {
    hello:'Hola', subtitle:'un pequeño paso cada día.', overview:'Tu espacio, a tu ritmo.',
    home:'Inicio', goals:'Objetivos', habits:'Hábitos', savings:'Ahorros', community:'Comunidad',
    today:'TU RESUMEN', goalsLabel:'Objetivos activos', habitsLabel:'Hábitos de hoy',
    savedLabel:'Ahorro acumulado', addGoal:'Añadir objetivo', addHabit:'Añadir hábito',
    newGoal:'¿Qué quieres conseguir?', newHabit:'¿Qué hábito quieres crear?',
    add:'Añadir', cancel:'Cancelar', done:'Hecho', mark:'Marcar como hecho',
    progress:'Progreso', target:'Meta de ahorro (€)', saved:'Ya tengo (€)', update:'Guardar cambios',
    communityTitle:'Un espacio para avanzar juntos', postPlaceholder:'Comparte algo que te haya hecho avanzar…',
    publish:'Publicar', likes:'me gusta', report:'Denunciar', noPosts:'Todavía no hay publicaciones. ¡Sé la primera persona!',
    login:'Entrar', signup:'Crear cuenta', email:'Correo electrónico', password:'Contraseña',
    account:'Tu cuenta', signout:'Cerrar sesión', demo:'Estás usando zelvi en modo de prueba.',
    cloud:'Conecta Supabase para guardar tu cuenta y sincronizar tus datos.',
    language:'Idioma', spanish:'Español', english:'English', welcome:'Tu vida, tus planes, tu camino.',
    create:'Crear cuenta gratis', already:'¿Ya tienes cuenta?', noAccount:'¿No tienes cuenta?',
    authNote:'Tus datos personales son privados. La comunidad solo muestra lo que decides publicar.',
    emptyGoals:'Aún no tienes objetivos. Empieza por uno pequeño.',
    emptyHabits:'Crea un hábito sencillo para empezar.',
    privacy:'Privacidad', premium:'Próximamente: zelvi premium'
  },
  en: {
    hello:'Hello', subtitle:'one small step every day.', overview:'Your space, at your own pace.',
    home:'Home', goals:'Goals', habits:'Habits', savings:'Savings', community:'Community',
    today:'YOUR OVERVIEW', goalsLabel:'Active goals', habitsLabel:'Today’s habits',
    savedLabel:'Total saved', addGoal:'Add a goal', addHabit:'Add a habit',
    newGoal:'What would you like to achieve?', newHabit:'What habit would you like to build?',
    add:'Add', cancel:'Cancel', done:'Done', mark:'Mark as done',
    progress:'Progress', target:'Savings target (€)', saved:'Already saved (€)', update:'Save changes',
    communityTitle:'A space to grow together', postPlaceholder:'Share something that helped you move forward…',
    publish:'Publish', likes:'likes', report:'Report', noPosts:'No posts yet. Be the first!',
    login:'Log in', signup:'Create account', email:'Email address', password:'Password',
    account:'Your account', signout:'Log out', demo:'You are using zelvi in demo mode.',
    cloud:'Connect Supabase to save your account and sync your data.',
    language:'Language', spanish:'Español', english:'English', welcome:'Your life, your plans, your way.',
    create:'Create a free account', already:'Already have an account?', noAccount:'New here?',
    authNote:'Your personal data is private. The community only shows what you choose to share.',
    emptyGoals:'No goals yet. Start with one small step.',
    emptyHabits:'Create a simple habit to get started.',
    privacy:'Privacy', premium:'Coming soon: zelvi premium'
  }
};

function makeId() { return `${Date.now()}-${Math.random().toString(36).slice(2,8)}`; }
function Button({ title, onPress, secondary=false, small=false, disabled=false }) {
  return <Pressable onPress={onPress} disabled={disabled} style={({pressed})=>[
    styles.button, secondary && styles.buttonSecondary, small && styles.buttonSmall,
    disabled && {opacity:.45}, pressed && {opacity:.78}
  ]}><Text style={[styles.buttonText, secondary && styles.buttonTextSecondary, small && {fontSize:12}]}>{title}</Text></Pressable>;
}
function Field({ value, onChangeText, placeholder, keyboardType, secureTextEntry, multiline }) {
  return <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder}
    placeholderTextColor={COLORS.muted} keyboardType={keyboardType} secureTextEntry={secureTextEntry}
    multiline={multiline} style={[styles.input, multiline && {minHeight:92,textAlignVertical:'top'}]} />;
}
function Card({ children, style }) { return <View style={[styles.card, style]}>{children}</View>; }

export default function App() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [lang, setLang] = useState('es');
  const t = copy[lang];
  const [section, setSection] = useState('home');
  const [session, setSession] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState([]);
  const [habits, setHabits] = useState([]);
  const [target, setTarget] = useState('1000');
  const [saved, setSaved] = useState('0');
  const [posts, setPosts] = useState([]);
  const [goalInput, setGoalInput] = useState('');
  const [habitInput, setHabitInput] = useState('');
  const [postInput, setPostInput] = useState('');
  const [showGoal, setShowGoal] = useState(false);
  const [showHabit, setShowHabit] = useState(false);

  const storageKey = session?.user?.id ? `zelvi:${session.user.id}` : 'zelvi:demo';
  useEffect(() => {
    let alive = true;
    async function init() {
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        if (alive) setSession(data.session);
        supabase.auth.onAuthStateChange((_event, next) => { if (alive) setSession(next); });
      }
      if (alive) setLoading(false);
    }
    init();
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (raw && alive) {
          const d = JSON.parse(raw);
          setGoals(d.goals || []); setHabits(d.habits || []);
          setTarget(String(d.target ?? '1000')); setSaved(String(d.saved ?? '0'));
          setPosts(d.posts || []);
        } else if (alive) {
          setGoals([]); setHabits([]); setTarget('1000'); setSaved('0'); setPosts([]);
        }
      } catch {}
    }
    load();
    return () => { alive = false; };
  }, [storageKey]);
  useEffect(() => {
    AsyncStorage.setItem(storageKey, JSON.stringify({goals,habits,target,saved,posts})).catch(()=>{});
  }, [storageKey, goals, habits, target, saved, posts]);

  const activeGoals = goals.filter(g => !g.completed);
  const today = new Date().toISOString().slice(0,10);
  const doneToday = habits.filter(h => h.lastDone === today).length;
  const amount = Math.max(0, Number(saved) || 0);
  const goalAmount = Math.max(0, Number(target) || 0);
  const percent = goalAmount ? Math.min(100, Math.round(amount / goalAmount * 100)) : 0;

  async function authenticate() {
    if (!email.trim() || password.length < 6) {
      Alert.alert('zelvi', lang === 'es' ? 'Introduce un correo y una contraseña de al menos 6 caracteres.' : 'Enter an email and a password of at least 6 characters.');
      return;
    }
    if (!supabase) {
      Alert.alert('zelvi', lang === 'es' ? 'El modo de prueba no necesita cuenta. Configura Supabase para activar el registro.' : 'Demo mode does not need an account. Configure Supabase to enable sign-up.');
      return;
    }
    setAuthBusy(true);
    const result = authMode === 'signup'
      ? await supabase.auth.signUp({email:email.trim(),password})
      : await supabase.auth.signInWithPassword({email:email.trim(),password});
    setAuthBusy(false);
    if (result.error) Alert.alert('zelvi', result.error.message);
    else if (authMode === 'signup' && !result.data.session) Alert.alert('zelvi', lang === 'es' ? 'Revisa tu correo para confirmar la cuenta.' : 'Check your email to confirm your account.');
  }
  async function signOut() { if (supabase) await supabase.auth.signOut(); setSession(null); setSection('home'); }
  async function createGoal() {
    if (!goalInput.trim()) return;
    setGoals(v => [...v,{id:makeId(),title:goalInput.trim(),completed:false,createdAt:today}]);
    setGoalInput(''); setShowGoal(false);
  }
  async function createHabit() {
    if (!habitInput.trim()) return;
    setHabits(v => [...v,{id:makeId(),title:habitInput.trim(),lastDone:''}]);
    setHabitInput(''); setShowHabit(false);
  }
  function toggleHabit(id) { setHabits(v=>v.map(h=>h.id===id?{...h,lastDone:h.lastDone===today?'':today}:h)); }
  function addPost() {
    if (!postInput.trim()) return;
    setPosts(v=>[{id:makeId(),text:postInput.trim(),likes:0,createdAt:new Date().toISOString(),author:session?.user?.email?.split('@')[0] || 'zelvi member'},...v]);
    setPostInput('');
  }
  function likePost(id) { setPosts(v=>v.map(p=>p.id===id?{...p,likes:p.likes+1}:p)); }
  function reportPost(id) {
    Alert.alert('zelvi', lang==='es'?'Gracias. En esta versión de prueba la denuncia no se envía a un equipo de moderación.':'Thanks. In this demo, reports are not sent to a moderation team.');
  }

  const nav = [
    ['home','⌂',t.home],['goals','◎',t.goals],['habits','✳',t.habits],
    ['savings','◷',t.savings],['community','♡',t.community]
  ];
  const sectionTitle = nav.find(n=>n[0]===section)?.[2] || t.home;

  if (loading) return <View style={styles.loading}><ActivityIndicator color={COLORS.dark}/></View>;

  if (!session && supabase && section === 'account') return (
    <View style={styles.authPage}>
      <Card style={styles.authCard}>
        <Text style={styles.logo}>zelvi<Text style={styles.logoDot}>.</Text></Text>
        <Text style={styles.tagline}>{t.welcome}</Text>
        <Text style={styles.sectionTitle}>{t.account}</Text>
        <Field value={email} onChangeText={setEmail} placeholder={t.email} keyboardType="email-address"/>
        <Field value={password} onChangeText={setPassword} placeholder={t.password} secureTextEntry/>
        <Button title={authBusy?'…':authMode==='login'?t.login:t.signup} onPress={authenticate} disabled={authBusy}/>
        <Button title={authMode==='login'?t.signup:t.login} onPress={()=>setAuthMode(authMode==='login'?'signup':'login')} secondary/>
        <Text style={styles.smallMuted}>{t.authNote}</Text>
      </Card>
    </View>
  );

  return (
    <View style={styles.app}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg}/>
      {wide ? <View style={styles.topbar}>
        <Text style={styles.logo}>zelvi<Text style={styles.logoDot}>.</Text></Text>
        <View style={styles.topLinks}>{nav.map(([id,icon,label])=><Pressable key={id} onPress={()=>setSection(id)} style={[styles.topLink,section===id&&styles.topLinkActive]}><Text style={styles.navIcon}>{icon}</Text><Text style={styles.navText}>{label}</Text></Pressable>)}</View>
        <View style={styles.topRight}>
          <Pressable onPress={()=>setLang(lang==='es'?'en':'es')}><Text style={styles.lang}>{lang.toUpperCase()}⌄</Text></Pressable>
          <Pressable onPress={()=>setSection('account')}><Text style={styles.avatar}>☺</Text></Pressable>
        </View>
      </View> : <View style={styles.mobileHeader}>
        <Text style={styles.logo}>zelvi<Text style={styles.logoDot}>.</Text></Text>
        <View style={{flexDirection:'row',alignItems:'center',gap:14}}>
          <Pressable onPress={()=>setLang(lang==='es'?'en':'es')}><Text style={styles.lang}>{lang.toUpperCase()}</Text></Pressable>
          <Pressable onPress={()=>setSection('account')}><Text style={styles.avatar}>☺</Text></Pressable>
        </View>
      </View>}
      <ScrollView contentContainerStyle={[styles.content,wide&&styles.contentWide]}>
        <View style={styles.headingRow}>
          <View style={{flex:1}}>
            <Text style={styles.eyebrow}>{section==='home'?t.today:'zelvi / '+sectionTitle.toLowerCase()}</Text>
            <Text style={styles.pageTitle}>{section==='home'?`${t.hello}${session?.user?.email?'!':'!'}`:sectionTitle}</Text>
            <Text style={styles.pageSubtitle}>{section==='home'?t.overview:t.subtitle}</Text>
          </View>
          {section==='home' && <View style={styles.datePill}><Text style={styles.dateText}>{new Date().toLocaleDateString(lang==='es'?'es-ES':'en-GB',{day:'2-digit',month:'short'})}</Text></View>}
        </View>

        {section==='home' && <>
          <Card style={styles.hero}>
            <View style={{flex:1}}>
              <Text style={styles.heroKicker}>A LITTLE MORE YOU</Text>
              <Text style={styles.heroTitle}>{t.welcome}</Text>
              <Text style={styles.heroText}>{t.subtitle}</Text>
            </View>
            <View style={styles.heroMark}><Text style={styles.heroMarkText}>z</Text></View>
          </Card>
          <View style={styles.statsGrid}>
            <Card style={styles.stat}><Text style={styles.statLabel}>{t.goalsLabel}</Text><Text style={styles.statValue}>{activeGoals.length}</Text><Text style={styles.statHint}>{t.goals}</Text></Card>
            <Card style={styles.stat}><Text style={styles.statLabel}>{t.habitsLabel}</Text><Text style={styles.statValue}>{doneToday}/{habits.length}</Text><Text style={styles.statHint}>{t.habits}</Text></Card>
            <Card style={styles.stat}><Text style={styles.statLabel}>{t.savedLabel}</Text><Text style={styles.statValue}>{amount.toLocaleString(lang==='es'?'es-ES':'en-GB')} €</Text><Text style={styles.statHint}>{percent}% {t.progress.toLowerCase()}</Text></Card>
          </View>
          <View style={styles.twoCols}>
            <Card style={styles.panel}>
              <View style={styles.panelHead}><Text style={styles.panelTitle}>{t.goals}</Text><Pressable onPress={()=>setSection('goals')}><Text style={styles.viewAll}>Ver todo ↗</Text></Pressable></View>
              {goals.length===0?<Text style={styles.empty}>{t.emptyGoals}</Text>:goals.slice(0,3).map(g=><View key={g.id} style={styles.listRow}><Text style={styles.bullet}>○</Text><Text style={[styles.listText,g.completed&&styles.strike]}>{g.title}</Text></View>)}
              <Button title={t.addGoal} small secondary onPress={()=>{setSection('goals');setShowGoal(true)}}/>
            </Card>
            <Card style={styles.panel}>
              <View style={styles.panelHead}><Text style={styles.panelTitle}>{t.habits}</Text><Pressable onPress={()=>setSection('habits')}><Text style={styles.viewAll}>Ver todo ↗</Text></Pressable></View>
              {habits.length===0?<Text style={styles.empty}>{t.emptyHabits}</Text>:habits.slice(0,3).map(h=><View key={h.id} style={styles.listRow}><Text style={styles.bullet}>{h.lastDone===today?'✓':'○'}</Text><Text style={styles.listText}>{h.title}</Text></View>)}
              <Button title={t.addHabit} small secondary onPress={()=>{setSection('habits');setShowHabit(true)}}/>
            </Card>
          </View>
        </>}

        {section==='goals' && <Card style={styles.panel}>
          <View style={styles.panelHead}><Text style={styles.panelTitle}>{t.goals}</Text><Button title={t.addGoal} small onPress={()=>setShowGoal(true)}/></View>
          {showGoal&&<View style={styles.formRow}><Field value={goalInput} onChangeText={setGoalInput} placeholder={t.newGoal}/><Button title={t.add} small onPress={createGoal}/><Button title="×" small secondary onPress={()=>setShowGoal(false)}/></View>}
          {goals.length===0?<Text style={styles.empty}>{t.emptyGoals}</Text>:goals.map(g=><View key={g.id} style={styles.itemRow}><Pressable onPress={()=>setGoals(v=>v.map(x=>x.id===g.id?{...x,completed:!x.completed}:x))} style={styles.check}><Text>{g.completed?'✓':''}</Text></Pressable><Text style={[styles.itemText,g.completed&&styles.strike]}>{g.title}</Text><Pressable onPress={()=>setGoals(v=>v.filter(x=>x.id!==g.id))}><Text style={styles.delete}>×</Text></Pressable></View>)}
        </Card>}

        {section==='habits' && <Card style={styles.panel}>
          <View style={styles.panelHead}><Text style={styles.panelTitle}>{t.habits}</Text><Button title={t.addHabit} small onPress={()=>setShowHabit(true)}/></View>
          {showHabit&&<View style={styles.formRow}><Field value={habitInput} onChangeText={setHabitInput} placeholder={t.newHabit}/><Button title={t.add} small onPress={createHabit}/><Button title="×" small secondary onPress={()=>setShowHabit(false)}/></View>}
          {habits.length===0?<Text style={styles.empty}>{t.emptyHabits}</Text>:habits.map(h=><View key={h.id} style={styles.itemRow}><Pressable onPress={()=>toggleHabit(h.id)} style={[styles.check,h.lastDone===today&&styles.checkDone]}><Text>{h.lastDone===today?'✓':''}</Text></Pressable><Text style={styles.itemText}>{h.title}</Text><Pressable onPress={()=>setHabits(v=>v.filter(x=>x.id!==h.id))}><Text style={styles.delete}>×</Text></Pressable></View>)}
        </Card>}

        {section==='savings' && <Card style={styles.panel}>
          <Text style={styles.panelTitle}>{t.savings}</Text>
          <Text style={styles.moneyBig}>{percent}%</Text>
          <View style={styles.progressTrack}><View style={[styles.progressFill,{width:`${percent}%`}]}/></View>
          <Text style={styles.empty}>{amount.toLocaleString('es-ES')} € / {goalAmount.toLocaleString('es-ES')} €</Text>
          <Text style={styles.fieldLabel}>{t.target}</Text><Field value={target} onChangeText={setTarget} keyboardType="decimal-pad"/>
          <Text style={styles.fieldLabel}>{t.saved}</Text><Field value={saved} onChangeText={setSaved} keyboardType="decimal-pad"/>
          <Text style={styles.smallMuted}>{lang==='es'?'Estos importes son un registro personal, no una cuenta bancaria.':'These amounts are a personal record, not a bank account.'}</Text>
        </Card>}

        {section==='community' && <View style={{gap:14}}>
          <Card style={styles.panel}>
            <Text style={styles.panelTitle}>{t.communityTitle}</Text>
            <Field value={postInput} onChangeText={setPostInput} placeholder={t.postPlaceholder} multiline/>
            <View style={{alignItems:'flex-end'}}><Button title={t.publish} onPress={addPost}/></View>
          </Card>
          {posts.length===0?<Card style={styles.panel}><Text style={styles.empty}>{t.noPosts}</Text></Card>:posts.map(p=><Card key={p.id} style={styles.post}>
            <View style={styles.postTop}><View style={styles.avatarSmall}><Text>z</Text></View><View style={{flex:1}}><Text style={styles.author}>{p.author}</Text><Text style={styles.smallMuted}>{new Date(p.createdAt).toLocaleDateString()}</Text></View><Pressable onPress={()=>reportPost(p.id)}><Text style={styles.report}>{t.report}</Text></Pressable></View>
            <Text style={styles.postText}>{p.text}</Text>
            <Pressable onPress={()=>likePost(p.id)}><Text style={styles.like}>♡ {p.likes} {t.likes}</Text></Pressable>
          </Card>)}
        </View>}

        {section==='account' && <Card style={styles.panel}>
          <Text style={styles.panelTitle}>{t.account}</Text>
          {session ? <>
            <Text style={styles.empty}>{session.user.email}</Text>
            <Button title={t.signout} secondary onPress={signOut}/>
          </> : supabase ? <>
            <Text style={styles.empty}>{t.authNote}</Text>
            <Field value={email} onChangeText={setEmail} placeholder={t.email} keyboardType="email-address"/>
            <Field value={password} onChangeText={setPassword} placeholder={t.password} secureTextEntry/>
            <Button title={authBusy?'…':authMode==='login'?t.login:t.signup} onPress={authenticate} disabled={authBusy}/>
            <Button title={authMode==='login'?t.signup:t.login} secondary onPress={()=>setAuthMode(authMode==='login'?'signup':'login')}/>
          </> : <>
            <Text style={styles.empty}>{t.demo}</Text>
            <Text style={styles.smallMuted}>{t.cloud}</Text>
          </>}
          <Text style={styles.smallMuted}>{t.premium}</Text>
          <Text style={styles.smallMuted}>{t.privacy}: {t.authNote}</Text>
        </Card>}

        <View style={styles.footer}><Text style={styles.footerLogo}>zelvi.</Text><Text style={styles.smallMuted}>your life, your pace.</Text></View>
      </ScrollView>
      {!wide && <View style={styles.bottomNav}>{nav.map(([id,icon,label])=><Pressable key={id} onPress={()=>setSection(id)} style={styles.bottomItem}><Text style={[styles.bottomIcon,section===id&&{color:COLORS.dark}]}>{icon}</Text><Text style={[styles.bottomText,section===id&&{color:COLORS.dark,fontWeight:'700'}]}>{label}</Text></Pressable>)}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  app:{flex:1,backgroundColor:COLORS.bg,minHeight:'100%'},
  loading:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:COLORS.bg},
  topbar:{height:78,backgroundColor:COLORS.paper,borderBottomWidth:1,borderBottomColor:COLORS.line,flexDirection:'row',alignItems:'center',paddingHorizontal:48,gap:44},
  logo:{fontSize:30,fontWeight:'800',letterSpacing:-1.8,color:COLORS.ink},\n  logoDot:{color:COLORS.sand},
  tagline:{fontSize:13,color:COLORS.muted,marginBottom:24},
  topLinks:{flex:1,flexDirection:'row',gap:8,alignItems:'center'},
  topLink:{paddingHorizontal:13,paddingVertical:10,borderRadius:18,flexDirection:'row',gap:7,alignItems:'center'},
  topLinkActive:{backgroundColor:COLORS.soft},
  navIcon:{fontSize:17,color:COLORS.dark},navText:{fontSize:13,color:COLORS.muted,fontWeight:'600'},
  topRight:{flexDirection:'row',alignItems:'center',gap:18},
  lang:{fontSize:11,fontWeight:'800',letterSpacing:1,color:COLORS.dark},
  avatar:{width:34,height:34,textAlign:'center',textAlignVertical:'center',overflow:'hidden',borderRadius:18,backgroundColor:COLORS.soft,color:COLORS.dark,fontSize:20,paddingTop:5},
  mobileHeader:{height:64,backgroundColor:COLORS.paper,borderBottomWidth:1,borderBottomColor:COLORS.line,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:22},
  content:{padding:22,paddingBottom:110,gap:20},
  contentWide:{width:'100%',maxWidth:1120,alignSelf:'center',paddingHorizontal:40,paddingTop:38,paddingBottom:70},
  headingRow:{flexDirection:'row',alignItems:'center',marginBottom:4},
  eyebrow:{fontSize:10,letterSpacing:2.1,fontWeight:'800',color:COLORS.muted,marginBottom:9},
  pageTitle:{fontSize:32,fontWeight:'700',letterSpacing:-1.2,color:COLORS.ink},
  pageSubtitle:{fontSize:14,color:COLORS.muted,marginTop:5},
  datePill:{backgroundColor:COLORS.paper,borderWidth:1,borderColor:COLORS.line,paddingHorizontal:14,paddingVertical:9,borderRadius:18},
  dateText:{fontSize:12,color:COLORS.dark,fontWeight:'700'},
  card:{backgroundColor:COLORS.paper,borderRadius:20,borderWidth:1,borderColor:COLORS.line,padding:20},
  hero:{backgroundColor:'#EDE4D7',borderColor:'#E6DACA',padding:26,minHeight:170,flexDirection:'row',alignItems:'center',overflow:'hidden'},
  heroKicker:{fontSize:9,fontWeight:'800',letterSpacing:2.3,color:COLORS.dark,marginBottom:14},
  heroTitle:{fontSize:26,fontWeight:'700',letterSpacing:-.8,color:COLORS.ink,maxWidth:440},
  heroText:{fontSize:13,color:COLORS.dark,marginTop:9},
  heroMark:{width:92,height:92,borderRadius:50,backgroundColor:'#F7F1E8',alignItems:'center',justifyContent:'center',marginLeft:16},
  heroMarkText:{fontSize:60,fontWeight:'300',color:'#BBA88F',marginTop:-8},
  statsGrid:{flexDirection:'row',gap:12},
  stat:{flex:1,padding:16,minWidth:0},
  statLabel:{fontSize:11,color:COLORS.muted,fontWeight:'600'},
  statValue:{fontSize:27,fontWeight:'700',color:COLORS.ink,marginTop:12,letterSpacing:-.8},
  statHint:{fontSize:11,color:COLORS.dark,marginTop:4},
  twoCols:{flexDirection:'row',gap:14,flexWrap:'wrap'},
  panel:{gap:14,flex:1,minWidth:250},
  panelHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},
  panelTitle:{fontSize:18,fontWeight:'700',color:COLORS.ink,letterSpacing:-.4},
  viewAll:{fontSize:11,color:COLORS.dark,fontWeight:'700'},
  empty:{fontSize:13,color:COLORS.muted,lineHeight:20},
  listRow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:6},
  bullet:{fontSize:18,color:COLORS.sand},listText:{fontSize:13,color:COLORS.ink,flex:1},
  strike:{textDecorationLine:'line-through',color:COLORS.muted},
  button:{backgroundColor:COLORS.dark,borderRadius:13,paddingHorizontal:18,paddingVertical:13,alignItems:'center',justifyContent:'center',minHeight:44},
  buttonSecondary:{backgroundColor:COLORS.soft,borderWidth:1,borderColor:COLORS.line},
  buttonSmall:{minHeight:34,paddingHorizontal:12,paddingVertical:8,borderRadius:11},
  buttonText:{color:COLORS.white,fontSize:13,fontWeight:'700'},
  buttonTextSecondary:{color:COLORS.dark},
  input:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:12,paddingHorizontal:14,paddingVertical:12,fontSize:14,color:COLORS.ink,minHeight:46,flex:1},
  formRow:{flexDirection:'row',gap:8,alignItems:'center',flexWrap:'wrap'},
  itemRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.line},
  check:{width:25,height:25,borderWidth:1,borderColor:COLORS.sand,borderRadius:8,alignItems:'center',justifyContent:'center'},
  checkDone:{backgroundColor:COLORS.beige,borderColor:COLORS.beige},
  itemText:{fontSize:14,color:COLORS.ink,flex:1},
  delete:{fontSize:22,color:COLORS.muted,paddingHorizontal:8},
  moneyBig:{fontSize:48,fontWeight:'700',color:COLORS.dark,letterSpacing:-2},
  progressTrack:{height:10,borderRadius:8,backgroundColor:COLORS.soft,overflow:'hidden'},
  progressFill:{height:10,backgroundColor:COLORS.dark,borderRadius:8},
  fieldLabel:{fontSize:12,fontWeight:'700',color:COLORS.dark,marginBottom:-7},
  smallMuted:{fontSize:11,color:COLORS.muted,lineHeight:17},
  post:{gap:14},
  postTop:{flexDirection:'row',alignItems:'center',gap:10},
  avatarSmall:{width:34,height:34,borderRadius:18,backgroundColor:COLORS.beige,alignItems:'center',justifyContent:'center'},
  author:{fontSize:13,fontWeight:'700',color:COLORS.ink},
  report:{fontSize:11,color:COLORS.muted},
  postText:{fontSize:14,lineHeight:22,color:COLORS.ink},
  like:{fontSize:12,color:COLORS.dark,fontWeight:'700'},
  footer:{alignItems:'center',paddingVertical:28,gap:4},
  footerLogo:{fontSize:18,fontWeight:'800',color:COLORS.dark,letterSpacing:-1},
  bottomNav:{position:'absolute',bottom:0,left:0,right:0,height:72,backgroundColor:COLORS.paper,borderTopWidth:1,borderTopColor:COLORS.line,flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingBottom:Platform.OS==='ios'?12:4},
  bottomItem:{flex:1,alignItems:'center',justifyContent:'center',gap:3},
  bottomIcon:{fontSize:20,color:COLORS.muted},
  bottomText:{fontSize:9,color:COLORS.muted},
  authPage:{flex:1,backgroundColor:COLORS.bg,justifyContent:'center',padding:22},
  authCard:{width:'100%',maxWidth:420,alignSelf:'center',gap:14},
  sectionTitle:{fontSize:22,fontWeight:'700',color:COLORS.ink}
});
