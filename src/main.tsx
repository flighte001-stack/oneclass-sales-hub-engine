import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

class ErrorBoundary extends React.Component<{children:React.ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return{failed:true};}
  componentDidCatch(error:unknown){console.error(error);}
  render(){
    if(this.state.failed)return <div style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f3f6fa",color:"#182538",padding:20,fontFamily:"sans-serif"}}>
      <div style={{maxWidth:420,textAlign:"center",background:"#fff",border:"1px solid #dbe3ed",borderRadius:16,padding:32}}>
        <h1 style={{fontSize:22}}>畫面暫時出問題</h1>
        <p style={{color:"#65758b",lineHeight:1.7}}>系統遇到一個錯誤，資料不會遺失。請按下面按鈕重新整理；如果還是進不去，請把這個畫面截圖傳給管理員。</p>
        <button onClick={()=>window.location.reload()} style={{background:"#08795d",color:"#fff",border:0,borderRadius:9,padding:"11px 22px",fontWeight:700,cursor:"pointer"}}>重新整理</button>
      </div>
    </div>;
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><ErrorBoundary><App /></ErrorBoundary></React.StrictMode>);
