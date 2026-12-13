import {reply,sameOrigin,parseBody,sb,setSession,clearSession,admin,cookies} from '../lib/server.js';
export default async function handler(req,res){try{
if(req.method==='GET'){const session=await admin(req,res);return session?reply(res,200,{email:session.user.email}):reply(res,401,{error:'관리자 로그인이 필요합니다.'});}
if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return reply(res,405,{error:'허용되지 않은 요청입니다.'});}
if(!sameOrigin(req))return reply(res,403,{error:'허용되지 않은 요청입니다.'});
const body=parseBody(req);if(!body)return reply(res,400,{error:'입력 정보를 확인해 주세요.'});
if(body.action==='logout'){const token=cookies(req).agit_access;if(token)await sb('/auth/v1/logout',{token,method:'POST'});clearSession(res,req);return reply(res,200,{ok:true});}
const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';if(!process.env.ADMIN_EMAIL||email!==process.env.ADMIN_EMAIL.toLowerCase()||typeof body.password!=='string'||body.password.length>200)return reply(res,401,{error:'이메일 또는 비밀번호를 확인해 주세요.'});
const response=await sb('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:body.password}});if(!response.ok)return reply(res,401,{error:'이메일 또는 비밀번호를 확인해 주세요.'});
const data=await response.json();if(!data.user.email_confirmed_at)return reply(res,403,{error:'이메일 인증이 필요합니다.'});setSession(res,data,req);return reply(res,200,{email:data.user.email});
}catch{return reply(res,503,{error:'로그인 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.'});}}
