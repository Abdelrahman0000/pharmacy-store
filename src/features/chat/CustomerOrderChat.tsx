import {useEffect,useRef,useState,type FormEvent} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {Link} from 'react-router-dom'
import {api,errorMessage} from '../../lib/http'
import {useAuth} from '../auth/AuthProvider'

type ChatMessage={id:number;seq:number;type:'USER'|'SYSTEM';body:string|null;senderId:number|null;sender:{name:string}|null;createdAt:string}
type ChatConversation={id:number;status:'OPEN'|'CLOSED';branch:{id:number;name:string};order:{orderNumber:string}|null}
const time=(value:string)=>new Intl.DateTimeFormat('ar-EG',{dateStyle:'short',timeStyle:'short'}).format(new Date(value))

export function CustomerOrderChat({orderId,orderNumber}:{orderId:number;orderNumber:string}){
 const {isAuthenticated,user}=useAuth(),cache=useQueryClient()
 const [open,setOpen]=useState(false),[conversationId,setConversationId]=useState<number>(),[body,setBody]=useState('')
 const lastRead=useRef(0)
 const list=useQuery({queryKey:['customer-chat-list',orderId],queryFn:async()=>{const r=await api.get('/chat/conversations',{params:{page:1,limit:10,orderId}});return r.data as {data:{id:number}[]}},enabled:open&&isAuthenticated,retry:false,refetchInterval:10000})
 const activeConversationId=conversationId??list.data?.data[0]?.id
 const create=useMutation({mutationFn:async()=>{const r=await api.post('/chat/orders/'+orderId+'/conversation');return r.data as {id:number}},onSuccess:async r=>{setConversationId(r.id);await cache.invalidateQueries({queryKey:['customer-chat-list',orderId]})}})
 const conversation=useQuery({queryKey:['customer-chat',activeConversationId],queryFn:async()=>{const r=await api.get('/chat/conversations/'+activeConversationId);return r.data as ChatConversation},enabled:open&&Boolean(activeConversationId),retry:false})
 const messages=useQuery({queryKey:['customer-chat-messages',activeConversationId],queryFn:async()=>{const r=await api.get('/chat/conversations/'+activeConversationId+'/messages',{params:{limit:100}});return r.data as {messages:ChatMessage[]}},enabled:open&&Boolean(activeConversationId),retry:false,refetchInterval:4000})
 const refresh=async()=>Promise.all([cache.invalidateQueries({queryKey:['customer-chat-list',orderId]}),cache.invalidateQueries({queryKey:['customer-chat',activeConversationId]}),cache.invalidateQueries({queryKey:['customer-chat-messages',activeConversationId]})])
 const send=useMutation({mutationFn:async()=>{if(!activeConversationId)throw new Error('ابدأ المحادثة أولًا');if(!body.trim())throw new Error('اكتب رسالتك أولًا');const r=await api.post('/chat/conversations/'+activeConversationId+'/messages',{body:body.trim(),clientMessageId:crypto.randomUUID()});return r.data},onSuccess:async()=>{setBody('');await refresh()}})
 useEffect(()=>{const latest=messages.data?.messages.at(-1);if(!activeConversationId||!latest||latest.seq<=lastRead.current)return;lastRead.current=latest.seq;void api.patch('/chat/conversations/'+activeConversationId+'/read',{upToSeq:latest.seq}).catch(()=>{lastRead.current=0})},[activeConversationId,messages.data?.messages])
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();send.mutate()}
 const current=conversation.data,rows=messages.data?.messages??[]
 return <section className="customer-chat panel" aria-labelledby="customer-chat-title">
  <div className="customer-chat__head"><div><h2 id="customer-chat-title">تواصل مع الفرع</h2><p>اسأل عن طلبك وتابع ردود فريق الفرع من هنا.</p></div><button type="button" className="btn btn--ghost btn--sm" onClick={()=>setOpen(v=>!v)}>{open?'إخفاء المحادثة':'فتح المحادثة'}</button></div>
  {!isAuthenticated?<p className="customer-chat__notice">سجّل الدخول للتواصل مع الفرع. <Link to={'/login?redirect='+encodeURIComponent('/orders/'+orderId)} className="link">تسجيل الدخول</Link></p>:null}
  {isAuthenticated&&open?<div className="customer-chat__body">
   {list.isError?<p className="customer-chat__error">{errorMessage(list.error)} <button type="button" onClick={()=>void list.refetch()}>إعادة المحاولة</button></p>:null}
   {!list.isPending&&!list.isError&&!conversationId&&!list.data?.data.length?<div className="customer-chat__start"><p>لا توجد محادثة لهذا الطلب حتى الآن.</p><button type="button" className="btn btn--sm" disabled={create.isPending} onClick={()=>create.mutate()}>{create.isPending?'جارٍ فتح المحادثة…':'ابدأ محادثة مع الفرع'}</button>{create.isError?<p className="customer-chat__error">{errorMessage(create.error)}</p>:null}</div>:null}
   {activeConversationId?(conversation.isError?<p className="customer-chat__error">{errorMessage(conversation.error)}</p>:current?<><div className="customer-chat__meta"><span>{current.branch.name}</span><span className={current.status==='OPEN'?'customer-chat__status':'customer-chat__status customer-chat__status--closed'}>{current.status==='OPEN'?'مفتوحة':'مغلقة'}</span><span>الطلب {current.order?.orderNumber??orderNumber}</span></div>
    <div className="customer-chat__messages" aria-live="polite">{messages.isError?<p className="customer-chat__error">{errorMessage(messages.error)}</p>:messages.isPending?<p>جارٍ تحميل الرسائل…</p>:rows.length===0?<p>ابدأ بإرسال رسالتك إلى فريق الفرع.</p>:rows.map(m=><article key={m.id} className={m.type==='SYSTEM'?'customer-chat__system':m.senderId===user?.id?'customer-chat__own':'customer-chat__other'}>{m.type==='USER'?<strong>{m.sender?.name??(m.senderId===user?.id?'أنت':'فريق الفرع')}</strong>:null}{m.body?<p>{m.body}</p>:null}>{a.mimeType.startsWith('image/')?'صورة':'ملف'} · {a.originalName} · تنزيل</button>)}<time>{time(m.createdAt)}</time></article>)}</div>
    {current.status==='OPEN'?<form className="customer-chat__composer" onSubmit={submit}><label htmlFor="customer-chat-message">رسالتك</label><textarea id="customer-chat-message" rows={3} value={body} onChange={e=>setBody(e.target.value)} placeholder="اكتب رسالتك هنا…"/><div className="customer-chat__actions"><button type="submit" className="btn btn--sm" disabled={send.isPending||!body.trim()}>{send.isPending?'جارٍ الإرسال…':'إرسال'}</button></div>{send.isError?<p className="customer-chat__error" role="alert">{errorMessage(send.error)}</p>:null}</form>:<p className="customer-chat__closed">المحادثة مغلقة، يمكنك الاطلاع على الرسائل السابقة فقط.</p>}</>:<p>جارٍ تحميل المحادثة…</p>):null}
  </div>:null}
 </section>
}
