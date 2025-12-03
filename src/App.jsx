import React, { useEffect, useState } from 'react';
import { getFirestore, collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { app } from './firebase';
const db = getFirestore(app);
const auth = getAuth(app);

export default function App() {
  const [logado, setLogado] = useState(false);
  const [email,setEmail]=useState('');
  const [senha,setSenha]=useState('');
  const [pedidos, setPedidos] = useState([]);

  useEffect(()=>{
    // subscribe to pedidos only after login
    let unsubscribe = () => {};
    if (logado) {
      const q = query(collection(db,'pedidos'), orderBy('criadoEm','desc'));
      unsubscribe = onSnapshot(q, (snap) => {
        const items = [];
        snap.forEach(d=> items.push({ id: d.id, ...d.data() }));
        setPedidos(items);
      });
    }
    return ()=> unsubscribe();
  },[logado]);

  const fazerLogout = async()=>{
    await signOut(auth);
    setLogado(false);
  };

  const handleLogin = async()=>{
    try{
      await signInWithEmailAndPassword(auth, email, senha);
      setLogado(true);
    }catch(e){
      alert('Erro ao logar: ' + (e.message || e));
    }
  };

  // When not logged in, show login form
  if(!logado){
    return (
      <div style={{display:"flex",flexDirection:"column",width:340,margin:"80px auto"}}>
        <h2>Painel Doce É Ser - Login</h2>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} style={{marginBottom:8,padding:8}}/>
        <input placeholder="Senha" type="password" value={senha} onChange={e=>setSenha(e.target.value)} style={{marginBottom:8,padding:8}}/>
        <button onClick={handleLogin} style={{padding:10}}>Entrar</button>
      </div>
    );
  }

  const changeStatus = async(id,newStatus)=>{
    try{
      const d = doc(db,'pedidos',id);
      await updateDoc(d,{ status: newStatus });
    }catch(e){
      alert('Erro ao atualizar status: ' + e.message);
    }
  };

  return (
    <div style={{maxWidth:1000,margin:'20px auto',padding:20}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <h1>Painel Doce É Ser - Pedidos</h1>
        <div>
          <button onClick={fazerLogout}>Sair</button>
        </div>
      </div>

      <table style={{width:'100%',borderCollapse:'collapse'}}>
        <thead>
          <tr style={{textAlign:'left',borderBottom:'1px solid #ddd'}}>
            <th>Pedido</th><th>Nome</th><th>Bairro</th><th>Total</th><th>Status</th><th>Hora</th><th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {pedidos.map(p=> (
            <tr key={p.id} style={{borderBottom:'1px solid #eee'}}>
              <td style={{padding:8}}>{p.id}</td>
              <td style={{padding:8}}>{p.customer?.nome}</td>
              <td style={{padding:8}}>{p.customer?.bairro}</td>
              <td style={{padding:8}}>R$ {typeof p.total === 'number' ? p.total.toFixed(2) : p.total}</td>
              <td style={{padding:8}}>{p.status}</td>
              <td style={{padding:8}}>{p.criadoEm?.toDate ? p.criadoEm.toDate().toLocaleString() : ''}</td>
              <td style={{padding:8}}>
                <button onClick={()=>changeStatus(p.id,'em_preparo')} style={{marginRight:6}}>Em preparo</button>
                <button onClick={()=>changeStatus(p.id,'saiu_entrega')} style={{marginRight:6}}>Saiu</button>
                <button onClick={()=>changeStatus(p.id,'entregue')}>Entregue</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
