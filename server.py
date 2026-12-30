import asyncio, json, math, random, socket, time
from aiohttp import web

arena = [
"111111111111111",
"1.............1",
"1..43.222.34..1",
"1.............1",
"1..2.11.11.2..1",
"1..2.1...1.2..1",
"1..2...4...2..1",
"1....3...3....1",
"1..2...4...2..1",
"1..2.1...1.2..1",
"1..2.11.11.2..1",
"1.............1",
"1..43.222.34..1",
"1.............1",
"111111111111111"]
crossdock=arena

def harbor_map():
    size=25
    grid=[['1' if x in (0,size-1) or y in (0,size-1) else '.' for x in range(size)] for y in range(size)]
    def pair(x,y,tiles):
        for n,ch in enumerate(tiles):
            grid[y][x+n]=grid[24-y][24-x-n]=ch
    # Two rotationally symmetric halves, with a staggered open center.
    for y,x,tiles in [
        (2,4,'34'),(2,10,'222'),(2,17,'44'),
        (3,8,'3'),(3,15,'3'),(4,3,'2'),(4,11,'4'),(4,19,'22'),
        (5,3,'2'),(5,6,'11'),(5,13,'22'),(5,17,'1'),
        (6,7,'1'),(6,10,'3'),(6,17,'1'),(6,21,'3'),
        (7,4,'44'),(7,15,'43'),(8,2,'3'),(8,8,'222'),(8,19,'2'),
        (9,5,'2'),(9,11,'1'),(9,13,'1'),(9,19,'2'),
        (10,5,'2'),(10,8,'4'),(10,15,'22'),(10,21,'44'),
        (11,3,'1'),(11,10,'3'),(11,13,'4'),(11,18,'3'),
        (12,3,'1'),(12,7,'34'),(12,12,'4')]:
        pair(x,y,tiles)
    return [''.join(row) for row in grid]

mag_sizes=(30,36,6,12,8,5,30,30,30)
reload_times=(1.45,1.2,1.95,1.7,1.85,2.15,1.52,2.05,1.72)
scores=[0,0]
intermission=0
TARGET=40
CONTROL_TARGET=60
control=False
zone_index=0
zone_timer=30
zone_owner=-1
fractions=[0.,0.]
feed=[]
def zone_center():
    locations=((12.5,10.5),(12.5,4.5),(12.5,14.5),(12.5,20.5)) if len(arena)==25 else ((7.5,7.5),(7.5,3.5),(7.5,11.5))
    return locations[zone_index%len(locations)]

def zone_radius():
    return 1.95 if len(arena)==25 else 1.4

def objective(dt):
    global zone_index,zone_timer,zone_owner,intermission
    if not control or not players: return
    x,y=zone_center()
    inside=[p for p in players.values() if p['hp'] and math.hypot(p['x']-x,p['y']-y)<=zone_radius()]
    teams={p['team'] for p in inside}
    zone_owner=next(iter(teams)) if len(teams)==1 else (-2 if teams else -1)
    elapsed=min(dt,zone_timer)
    if zone_owner>=0:
        for p in inside: p['held']+=elapsed
        fractions[zone_owner]+=elapsed
        while fractions[zone_owner]>=1-1e-9:
            fractions[zone_owner]=max(0,fractions[zone_owner]-1)
            scores[zone_owner]+=1
            if scores[zone_owner]>=CONTROL_TARGET:
                intermission=5
                return
    zone_timer-=elapsed
    if zone_timer<1e-8:
        zone_timer=30
        zone_index+=1
        zone_owner=-1
        if dt>elapsed: objective(dt-elapsed)

def zone_state():
    if not control: return None
    x,y=zone_center()
    return dict(x=x,y=y,r=zone_radius(),owner=zone_owner,left=round(zone_timer,2),target=CONTROL_TARGET)

frags=[]
frag_id=0

players, clients = {}, {}
addresses = socket.gethostbyname_ex(socket.gethostname())[2]
serial = 0
fill_enabled=False
bot_serial=0
# Damage per projectile, shot interval, range, pellet angles
weapons = [
    (25,.15,18,(0,)),
    (15,.075,7,(0,)),
    (15,.78,5,tuple(j*.035 for j in range(-4,5))),
    (75,.85,20,(0,)),
    (85,.68,25,(0,)),
    (110,1.55,30,(0,)),
    (24,.09,22,(0,)),   # M4
    (36,.145,23,(0,)),  # AKM-47
    (29,.115,25,(0,))   # SCAR-Light
]

def clear(x,y):
    return arena[int(y)][int(x)] == '.'

RESPAWN_SECONDS=10
MAX_HP=150
MEDICAL={'bandage':(2,30),'medkit':(5,MAX_HP)}

def cancel_heal(p):
    p.update(treatment='',healing=0)

def heal_tick(p,dt):
    item=p['treatment']
    if not item: return
    if not p['hp'] or p['fire'] or p['pending'] or p['move']:
        cancel_heal(p)
        return
    p['healing']-=dt
    if p['healing']<=1e-8:
        p['hp']=min(MAX_HP,p['hp']+MEDICAL[item][1])
        p[item]-=1
        cancel_heal(p)


def at_rack(p):
    x=len(arena)-p['x'] if p['team'] else p['x']
    return 1<=x<=3 and abs(p['y']-len(arena)/2)<=1.5 and p['z']<.1

def protected(p):
    return p['guard']>0 and at_rack(p)

def recovery_tick(p,dt):
    p['guard']=max(0,p['guard']-dt) if at_rack(p) else 0
    p['quiet']=max(0,p['quiet']-dt)
    if p['quiet'] or p['healing'] or p['fire'] or not 0<p['hp']<MAX_HP//2:
        p['regen']=0
        return
    p['regen']+=dt*8
    gain=int(p['regen'])
    p['hp']=min(MAX_HP//2,p['hp']+gain)
    p['regen']-=gain

def pickup(p,k):
    if not p['hp'] or intermission or p['move'] or not at_rack(p) or not 0<=k<len(weapons): return
    if p['armed'] and p['weapon']==k: return
    p.update(armed=True,weapon=k,reload=0,pending=False,fire=False)

def spawn(p):
    spots = [(x+.5,y+.5) for y,row in enumerate(arena) for x,c in enumerate(row) if abs(y+.5-len(arena)/2)<=1 and c=='.' and (x<=2 if p['team']==0 else x>=len(arena)-3)]
    random.shuffle(spots)
    x,y=max(spots,key=lambda s:min((math.dist(s,(q['x'],q['y'])) for q in players.values() if q is not p and q['hp']),default=0))
    p.update(ads=False,heat=0,guard=5,quiet=0,regen=0,contributors={},armed=False,x=x,y=y,hp=MAX_HP,maxHp=MAX_HP,bandage=3,medkit=1,treatment='',healing=0,mag=list(mag_sizes),reload=0,pending=False,grenades=2,throwWait=0,move=None,ground=0,z=0,vz=0,crouch=False,duck=0,lean=0,peek=0,pitch=0,shield=0,active=0,recharge=0,dash=0,slide=0,slide_angle=0,recovery=0,sprint=False,a=math.atan2(len(arena)/2-y,len(arena)/2-x),dead=0,fire=False,f=0,r=0,cool=0)

def add(i,name,choice=-1):
    team=int(sum(q['team']==0 for q in players.values())>sum(q['team']==1 for q in players.values()))
    p=dict(team=team,id=i,name=name,score=0,deaths=0,held=0,assists=0,headKills=0,weapon=0,shots=0,hits=0)
    spawn(p)
    free=[k for k in range(8) if all(q['skin']!=k for q in players.values())]
    p['skin']=choice if choice in free else free[0]
    players[i]=p

HEIGHTS={'.':0,'1':3.6,'2':1.29,'3':1.29,'4':.81}

def eyes(p):
    shift=.275*p['lean']
    return (p['x']-math.sin(p['a'])*shift,p['y']+math.cos(p['a'])*shift,
            p['z']+.94-.34*p['duck']-.06*abs(p['lean']))

def open_ray(origin, end):
    # Traverse each crossed grid cell and compare the lowest ray point with its cover.
    x,y,h=origin
    dx,dy,dh=(b-a for a,b in zip(origin,end))
    ix,iy=int(x),int(y)
    sx,sy=1 if dx>0 else -1,1 if dy>0 else -1
    tx=abs((ix+(dx>0)-x)/dx) if dx else math.inf
    ty=abs((iy+(dy>0)-y)/dy) if dy else math.inf
    t=0
    while t<1:
        stop=min(tx,ty,1)
        if not (0<=ix<len(arena) and 0<=iy<len(arena)): return False
        if h+dh*(stop if dh<0 else t)<=HEIGHTS[arena[iy][ix]]: return False
        t=stop
        if t>=1: break
        if tx<=ty:
            ix+=sx
            tx+=abs(1/dx)
        else:
            iy+=sy
            ty+=abs(1/dy)
    return True

def visible(p,q):
    return open_ray(eyes(p),eyes(q))

def support(x,y):
    return max(HEIGHTS[arena[int(y+v)][int(x+u)]] for u in (-.21,.21) for v in (-.21,.21))

def traversal(p):
    if p['move'] or p['vz'] or p['dash'] or not p['hp']: return None
    x,y=p['x'],p['y']
    dx,dy=math.cos(p['a']),math.sin(p['a'])
    # Choose the first ledge in front, never a higher wall behind it.
    for j in range(1,9):
        i,k=int(x+dx*j*.1),int(y+dy*j*.1)
        top=HEIGHTS[arena[k][i]]
        if top<=p['z']: continue
        if top>1.29: return None
        tx,ty=i+.5,k+.5
        if abs(dx)>=abs(dy):
            tx=i+(.34 if dx>0 else .66)
            ty=min(k+.73,max(k+.27,y))
            sx,sy=(1 if dx>0 else -1),0
        else:
            ty=k+(.34 if dy>0 else .66)
            tx=min(i+.73,max(i+.27,x))
            sx,sy=0,(1 if dy>0 else -1)
        if math.hypot(tx-x,ty-y)>1.2: return None
        kind='climb'
        if top==.81 and support(tx+sx,ty+sy)==0:
            kind='vault'
            tx+=sx
            ty+=sy
        if any(support(x+(tx-x)*n/32,y+(ty-y)*n/32)>top for n in range(33)): return None
        return dict(kind=kind,x=x,y=y,z=p['z'],tx=tx,ty=ty,top=top,t=0)
    return None

def traverse(p,dt):
    m=p['move']
    vault=m['kind']=='vault'
    t=m['t']=min(1,m['t']+dt/(.78 if vault else .63))
    def smooth(u):
        v=max(0,min(1,u))
        return v*v*(3-2*v)
    u=smooth((t-.36)/(.41 if vault else .64))
    x=m['x']+(m['tx']-m['x'])*u
    y=m['y']+(m['ty']-m['y'])*u
    z=m['z']+(m['top']-m['z'])*smooth(t/.36)+.13*math.sin(math.pi*t)
    if vault: z*=1-smooth((t-.77)/.23)
    ground=support(x,y)
    p.update(x=x,y=y,z=max(ground,z),ground=ground,duck=.55*math.sin(math.pi*t))
    if t>=1: p.update(move=None,z=ground,duck=0)

def pose(p,dt):
    floor=support(p['x'],p['y'])
    p['ground']=floor
    p['vz']-=10*dt
    p['z']=max(floor,p['z']+dt*(p['vz']+5*dt))
    if p['z']==floor: p['vz']=0
    p['duck']+=max(-dt*7,min(dt*7,int(p['crouch'])-p['duck']))
    goal=0 if p['vz'] or p['dash'] else p['peek']
    p['lean']+=max(-dt*8,min(dt*8,goal-p['lean']))
    while abs(p['lean'])>.001:
        x,y,h=eyes(p)
        if all(HEIGHTS[arena[int(y+v)][int(x+u)]]<h for u in (-.09,.09) for v in (-.09,.09)): break
        p['lean']=math.copysign(max(0,abs(p['lean'])-.08),p['lean'])

def impact(p,q,ray,reach):
    origin=eyes(p)
    ox,oy,oh=origin
    ex,ey,eh=eyes(q)
    # Legs stay planted while the upper body moves around the corner.
    hips=q['z']+.45-.29*q['duck']
    zones=(('head',1,eh-.075,eh+.14,.103),
           ('body',.57,hips,eh-.075,.207),
           ('legs',0,q['z'],hips,.15))
    for zone,fraction,low,high,radius in zones:
        x=q['x']+fraction*(ex-q['x'])-ox
        y=q['y']+fraction*(ey-q['y'])-oy
        d=x*math.cos(ray)+y*math.sin(ray)
        if not 0<d<=reach or abs(x*math.sin(ray)-y*math.cos(ray))>radius: continue
        h=oh+d*math.tan(p['pitch'])
        if low<=h<=high and open_ray(origin,(ox+d*math.cos(ray),oy+d*math.sin(ray),h)): return zone
    return None

def waypoint(p,q):
    start=int(p['x']),int(p['y'])
    goal=int(q['x']),int(q['y'])
    if not clear(*goal):
        goal=min(((x,y) for y,row in enumerate(arena) for x,c in enumerate(row) if c=='.'),
                 key=lambda cell:math.dist(cell,goal)+.01*math.dist(cell,start))
    queue=[start]
    previous={start:None}
    for x,y in queue:
        if (x,y)==goal: break
        for cell in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if cell not in previous and clear(*cell):
                previous[cell]=(x,y)
                queue.append(cell)
    while previous.get(goal) not in (None,start): goal=previous[goal]
    return goal[0]+.5,goal[1]+.5

def ability(p,action):
    if not p['hp'] or intermission: return
    if p['move']: return
    if action in MEDICAL:
        if p['treatment']==action:
            cancel_heal(p)
        elif p[action] and p['hp']<MAX_HP and not any(p[key] for key in ('healing','fire','reload','throwWait','dash','slide','vz')):
            p.update(treatment=action,healing=MEDICAL[action][0],pending=False)
        return
    if p['healing'] and action in ('jump','dash','frag','reload'): cancel_heal(p)
    if action.startswith('take:'):
        if action[5:] in '012345678' and len(action)==6: pickup(p,int(action[5]))
        return
    if not p['armed'] and action in ('reload','frag'): return
    if action=='frag' and p['grenades'] and not p['throwWait']:
        toss(p)
    if action=='reload' and not p['reload'] and p['mag'][p['weapon']]<mag_sizes[p['weapon']]:
        p.update(reload=reload_times[p['weapon']],pending=False)
    if action=='neutral': p.update(slide=0,dash=0)
    if p['slide'] and action in ('jump','crouch','left','right','dash'): return
    if action=='jump' and not p['vz'] and not p['dash']:
        ledge=traversal(p)
        if ledge:
            p.update(move=ledge,crouch=False,peek=0,lean=0)
            return
        p.update(vz=3.65,crouch=False,peek=0,lean=0)
    if action=='crouch' and not p['vz']:
        if p['sprint'] and p['f']>.55 and not (p['recovery'] or p['crouch'] or p['fire'] or p['peek']):
            p.update(slide=.52,slide_angle=p['a']+math.atan2(p['r'],p['f']),recovery=2,crouch=True)
        else:
            p.update(crouch=not p['crouch'],dash=0)
    if action in ('left','right'):
        side=1 if action=='right' else -1
        p['peek']=0 if p['peek']==side else side
    if action=='neutral': p.update(peek=0,crouch=False)
    if action=='shield' and not p['recharge'] and not p['active']:
        p.update(shield=75,active=4)
    if action=='dash' and not p['recovery'] and not p['vz']:
        p.update(crouch=False,peek=0)
        p.update(dash=.17,recovery=3.5,df=p['f'] if p['f'] or p['r'] else 1,dr=p['r'])

def drain(p,damage):
    if damage>0:
        cancel_heal(p)
        p.update(quiet=6,regen=0)
    blocked=min(p['shield'],damage)
    p['shield']-=blocked
    if blocked and not p['shield']: p.update(active=0,recharge=12)
    p['hp']=max(0,p['hp']-damage+blocked)

def zone_damage(base,zone):
    if zone=='head': return base*2
    if zone=='legs': return (base*3+2)//4
    return base

def strike(p,q,damage,now,zone='frag'):
    global intermission
    if protected(q) or not q['hp']: return
    q['contributors'][p['id']]=now
    p['hitZone']=zone
    damage=zone_damage(damage,zone)
    before=q['hp']+q['shield']
    drain(q,damage)
    p['dealt']=p.get('dealt',0)+before-q['hp']-q['shield']
    p['victim']=q['name']
    q['incoming']=math.atan2(p['y']-q['y'],p['x']-q['x'])
    p['hits']+=1
    if not q['hp']:
        for uid,when in q['contributors'].items():
            helper=players.get(uid)
            if helper and helper is not p and helper['team']==p['team'] and now-when<=8:
                helper['assists']+=1
        p['score']+=1
        p['killZone']=zone
        p['killName']=q['name']
        if zone=='head': p['headKills']+=1
        q['deaths']+=1
        q['dead']=now+RESPAWN_SECONDS
        feed.insert(0,dict(killer=p['name'],victim=q['name'],team=p['team'],weapon=-1 if zone=='frag' else p['weapon'],head=zone=='head',time=4))
        del feed[3:]
        if not control:
            scores[p['team']]+=1
            if scores[p['team']]>=TARGET: intermission=5

def toss(p):
    global frag_id
    p.update(guard=0,quiet=6,regen=0)
    frag_id+=1
    x,y,z=eyes(p)
    elevation=min(1.24,p['pitch']+.43)
    speed=6.8*math.cos(elevation)
    frags.append(dict(id=frag_id,owner=p['id'],x=x,y=y,z=z,
                      vx=speed*math.cos(p['a']),vy=speed*math.sin(p['a']),
                      vz=6.8*math.sin(elevation),life=1.75))
    p.update(grenades=p['grenades']-1,throwWait=.85)

def update_frags(dt,now):
    for g in frags[:]:
        owner=players.get(g['owner'])
        if not owner or g['life']<=-.48:
            frags.remove(g)
            continue
        old=g['life']
        g['life']-=dt
        if old<=0: continue
        # Substeps keep fast throws from crossing narrow edges between server ticks.
        steps=max(1,math.ceil(dt/.012))
        h=dt/steps
        for _ in range(steps):
            for axis in ('x','y'):
                prev=g[axis]
                g[axis]+=g['v'+axis]*h
                cell=arena[int(g['y'])][int(g['x'])]
                if cell=='1' or HEIGHTS[cell]>=g['z']-.035:
                    g[axis]=prev
                    g['v'+axis]*=-.46
            g['vz']-=10*h
            g['z']+=g['vz']*h
            floor=HEIGHTS[arena[int(g['y'])][int(g['x'])]]+.04
            if g['z']<floor:
                g['z']=floor
                g['vz']=max(0,-g['vz']*.33) if g['vz']<-.6 else 0
                g['vx']*=.68
                g['vy']*=.68
            if len(arena)==15 and g['z']>3.23 and 4.2<g['x']<10.8 and 3.6<g['y']<11.4:
                g['z']=3.23
                g['vz']=-abs(g['vz'])*.5
        if g['life']>0: continue
        origin=g['x'],g['y'],g['z']
        for q in players.values():
            if not q['hp'] or q['team']==owner['team']: continue
            center=q['x'],q['y'],q['z']+.52-.23*q['duck']
            distance=math.dist(origin,center)
            if distance<2.85 and open_ray(origin,center):
                strike(owner,q,min(120,round(60*(2.85-distance))),now)
                if intermission: return

def new_round():
    frags.clear()
    feed.clear()
    global intermission,zone_index,zone_timer,zone_owner
    zone_index,zone_timer,zone_owner=0,30,-1
    fractions[:]=[0.,0.]
    scores[:]=[0,0]
    intermission=0
    for p in players.values():
        p['score']=p['assists']=p['deaths']=p['headKills']=p['held']=0
        spawn(p)

def fill_slots():
    global bot_serial
    while clients and len(players)<8:
        bot_serial-=1
        add(bot_serial,'Bot')
        p=players[bot_serial]
        p['name']='BOT '+('Vega','Orion','Nova','Atlas','Kite','Echo','Ash','Rook')[p['skin']]
        p['weapon']=(6,1,3,7,4,1,0,8)[p['skin']]

def make_room(choice):
    humans=[p for i,p in players.items() if i>0]
    team=int(sum(p['team']==0 for p in humans)>sum(p['team']==1 for p in humans))
    bots=[p for i,p in players.items() if i<0]
    if not bots: return
    outgoing=next(p for p in bots if p['team']==team)
    requested=next((p for p in bots if p['skin']==choice),None)
    if requested:
        requested['skin']=outgoing['skin']
        requested['name']=outgoing['name']
    players.pop(outgoing['id'])
    routes.pop(outgoing['id'],None)

def run_to_zone(p):
    x,y=zone_center()
    squad=[i for i,q in players.items() if i<=0 and q['team']==p['team']]
    rank=squad.index(p['id'])
    # Keep one supporting bot on the flank while the other bots contest the ring.
    if rank>=2 and p['fire'] and zone_owner!=1-p['team']: return
    side=1 if p['team']==0 else -1
    for ox,oy in [((0,0),(1,0),(-1,1),(0,-1))[rank],(0,0)]:
        if clear(x+side*ox,y+side*oy):
            x,y=x+side*ox,y+side*oy
            break
    dx,dy=x-p['x'],y-p['y']
    if math.hypot(dx,dy)<.33:
        p.update(f=0,r=0)
        return
    cell=(int(p['x']),int(p['y']),int(x),int(y))
    nav=routes.get(p['id'])
    if not nav or nav[0]!=cell:
        nav=routes[p['id']]=(cell,waypoint(p,dict(x=x,y=y)))
    tx,ty=nav[1]
    if abs(tx-p['x'])>.5 and abs(ty-p['y'])>.23: tx=int(p['x'])+.5
    elif abs(ty-p['y'])>.5 and abs(tx-p['x'])>.23: ty=int(p['y'])+.5
    heading=math.atan2(ty-p['y'],tx-p['x'])
    if not p['fire']: p.update(a=heading,pitch=0)
    speed=.54 if p['fire'] else .84
    p.update(f=speed*math.cos(heading-p['a']),r=speed*math.sin(heading-p['a']))

def bot_turn(p,targets,now):
    if not targets:
        p.update(fire=False,ads=False,f=0,r=0)
        return
    role=abs(p['id'])
    w=p['weapon']
    q=next((t for t in targets if visible(p,t)),targets[0])
    ex,ey,eh=eyes(q)
    distance=math.hypot(ex-p['x'],ey-p['y'])
    engaged=distance<weapons[w][2] and visible(p,q)
    if engaged:
        aim_height=eh-.21
        if not open_ray(eyes(p),(ex,ey,aim_height)): aim_height=eh
        if p.get('lock')!=q['id']:
            p.update(lock=q['id'],ready=now+.32+role%4*.065)
        aimed=distance>4 and w not in (1,2)
        burst=(now-p['ready'])%(1.14+role%3*.08)
        steady=not aimed or w in (3,4,5) or burst<.72
        sway=math.sin(now*3.7+role)*min(.065,.33/max(1,distance))
        p.update(a=math.atan2(ey-p['y'],ex-p['x'])+sway,
                 pitch=math.atan2(aim_height-eyes(p)[2],distance),
                 fire=now>=p['ready'] and steady,sprint=False,ads=aimed,
                 f=.32 if distance>6 else -.18 if distance<2 else 0,
                 r=.4*math.sin(now*1.65+role))
        if p['hp']<46: ability(p,'shield')
    else:
        cell=(int(p['x']),int(p['y']),int(q['x']),int(q['y']))
        nav=routes.get(p['id'])
        if not nav or nav[0]!=cell:
            nav=routes[p['id']]=(cell,waypoint(p,q))
        x,y=nav[1]
        if abs(x-p['x'])>.5 and abs(y-p['y'])>.23: x=int(p['x'])+.5
        elif abs(y-p['y'])>.5 and abs(x-p['x'])>.23: y=int(p['y'])+.5
        p.update(lock=None,fire=False,ads=False,f=.69,r=0,pitch=0,a=math.atan2(y-p['y'],x-p['x']))

routes={}

def accuracy(p):
    # Angular half-width in radians. Still, recovered first shots stay centered.
    moving=min(1,math.hypot(p['f'],p['r']))
    bloom=p['heat']*(.022,.032,.012,.017,.018,.021,.021,.031,.017)[p['weapon']]
    width=(moving*.018+bloom)*(.30 if p['ads'] else 1)*(1-.42*p['duck'])
    if p['slide'] or p['dash']: width+=.018
    if p['vz']: width+=.035
    return width

def step(dt,now):
    global intermission
    if intermission:
        intermission=max(0,intermission-dt)
        if not intermission: new_round()
        return
    for event in feed: event['time']-=dt
    feed[:]=[e for e in feed if e['time']>0]
    for p in players.values():
        if p['reload']:
            p['reload']=max(0,p['reload']-dt)
            if not p['reload']: p['mag'][p['weapon']]=mag_sizes[p['weapon']]
        for key in ('active','recharge','recovery','dash','slide','throwWait'):
            p[key]=max(0,p[key]-dt)
        if p['shield'] and not p['active']: p.update(shield=0,recharge=12)

    update_frags(dt,now)
    if intermission: return
    for i,p in players.items():
        if not p['hp']:
            if now>=p['dead']: spawn(p)
            continue
        p['heat']=max(0,p['heat']-dt*(1.1 if p['fire'] else 3.2))
        recovery_tick(p,dt)
        if p['move']:
            p['guard']=0
            traverse(p,dt)
            continue
        heal_tick(p,dt)
        if i<=0 and not p['armed']: pickup(p,p['weapon'])
        targets=sorted((q for q in players.values() if q['team']!=p['team'] and q['hp'] and not protected(q)),key=lambda q:math.hypot(q['x']-p['x'],q['y']-p['y']))
        if i<=0 and control:
            bot_turn(p,targets,now)
            run_to_zone(p)
        elif i<0: bot_turn(p,targets,now)
        elif i==0:
            if not targets:
                p.update(fire=False,ads=False,f=0,r=0)
                continue
            q=targets[0]
            ex,ey,eh=eyes(q)
            p['a']=math.atan2(ey-p['y'],ex-p['x'])
            p['pitch']=math.atan2(eh-.2-eyes(p)[2],math.hypot(ey-p['y'],ex-p['x']))
            p['fire']=visible(p,q) and math.hypot(ex-p['x'],ey-p['y'])<weapons[0][2]
            if p['hp']<=50 and p['fire']: ability(p,'shield')
            p['f']=.22 if p['fire'] else .54
            p['r']=.48*math.sin(now*1.7)
            if not p['fire']:
                x,y=waypoint(p,q)
                if abs(x-p['x'])>.5 and abs(y-p['y'])>.23: x=int(p['x'])+.5
                elif abs(y-p['y'])>.5 and abs(x-p['x'])>.23: y=int(p['y'])+.5
                p.update(a=math.atan2(y-p['y'],x-p['x']),r=0)
        a=p['a']
        f,r=(p['df'],p['dr']) if p['dash'] else (p['f'],p['r'])
        speed=9 if p['dash'] else 1.75 if p['crouch'] or p['peek'] else 4.85 if p['sprint'] and not p['fire'] else 3.6
        if p['slide']:
            a,f,r=p['slide_angle'],1,0
            speed=1.75+5.6*p['slide']/.52
        if p['ads'] and not (p['dash'] or p['slide']): speed=min(speed,2.45)
        if p['healing']: speed=1.5
        v=dt*speed/max(1,math.hypot(f,r))
        for axis,d in [('x',math.cos(a)*f-math.sin(a)*r),('y',math.sin(a)*f+math.cos(a)*r)]:
            old=p[axis]
            p[axis]+=v*d
            if support(p['x'],p['y'])>p['z']: p[axis]=old
        pose(p,dt)
        if p['guard'] and not at_rack(p): p['guard']=0
        w=p['weapon']
        if not p['mag'][w] and not p['reload']: p['reload']=reload_times[w]
        if p['armed'] and (p['fire'] or p['pending']>now) and not p['reload'] and p['throwWait']<.43 and now>=p['cool']:
            p['pending']=False
            p['mag'][w]-=1
            if not p['mag'][w]: p['reload']=reload_times[w]
            damage,delay,reach,angles=weapons[p['weapon']]
            p['cool']=now+(.95 if not i else max(.24,delay) if i<0 else delay)
            p.update(guard=0,quiet=6,regen=0)
            p['shots']+=1
            p['stopAt']=None
            spread=accuracy(p)
            a=p['a']+random.uniform(-spread,spread)
            p['heat']=min(1,p['heat']+.29)
            p['shotPose']=(*eyes(p),a,p['pitch'],w)
            for offset in angles:
                ray=a+offset
                for q in targets:
                    if not q['hp']: continue
                    zone=impact(p,q,ray,reach)
                    if not zone: continue
                    if offset==0: p['stopAt']=math.hypot(p['x']-q['x'],p['y']-q['y'])
                    strike(p,q,10 if not i else round(damage*.58) if i<0 else damage,now,zone)
                    if intermission: return
                    break

    objective(dt)

async def publish(ws,message):
    try:
        await asyncio.wait_for(ws.send_str(message),.5)
    except (OSError,TimeoutError):
        await ws.close()

async def tick(app):
    last=time.monotonic()
    while True:
        await asyncio.sleep(.033)
        now=time.monotonic()
        step(min(now-last,.08),now)
        last=now
        snapshot=[]
        for p in players.values():
            ledge=traversal(p)
            snapshot.append(dict(p,spread=round(accuracy(p),4),rack=at_rack(p),wait=max(0,p["dead"]-now),points=scores,roundEnd=intermission,hint=ledge['kind'] if ledge else 'jump'))
            snapshot[-1].pop('contributors')
        if snapshot: snapshot[0].update(frags=frags,zone=zone_state(),feed=feed)
        if not snapshot: continue
        message=json.dumps(snapshot,separators=(',',':'))
        # One in-flight update per connection. Skip stale frames on a congested phone.
        for ws in list(clients.values()):
            previous=ws.get('writer')
            if not previous or previous.done():
                ws['writer']=asyncio.create_task(publish(ws,message))

async def connect(req):
    global serial,fill_enabled,control
    if req.headers.get('Origin','http://'+req.host)!='http://'+req.host: raise web.HTTPForbidden()
    ws=web.WebSocketResponse(heartbeat=5,max_msg_size=512)
    await ws.prepare(req)
    if len(clients)>=8:
        await ws.close(code=4001,message=b'Full')
        return ws
    serial+=1
    i=serial
    if not clients:
        fill_enabled=req.query.get('bots')=='1'
        control=req.query.get('mode')=='control'
    clients[i]=ws
    players.pop(0,None)
    choice=req.query.get('skin','')
    choice=int(choice) if choice in list('01234567') else -1
    if fill_enabled: make_room(choice)
    add(i,req.query.get('name','').strip()[:14] or f'Pilot {i}',choice)
    starter=req.query.get('weapon','0')
    if starter in {str(k) for k in range(len(weapons))}: players[i]['weapon']=int(starter)
    if fill_enabled: fill_slots()
    elif len(clients)==1: add(0,'Training bot')
    elif len(clients)==2: new_round()
    try:
        await ws.send_json(dict(id=i,map=arena,sizes=mag_sizes,reloadTimes=reload_times,stats=[(d,zone_damage(d,"head"),zone_damage(d,"legs"),reach) for d,_,reach,_ in weapons]))
        async for msg in ws:
            if msg.type!=web.WSMsgType.TEXT: break
            packet=msg.json()
            if isinstance(packet,str):
                ability(players[i],packet)
                continue
            f,r,a,fire,*selection=packet
            pitch=selection[2] if len(selection)>2 else 0
            if type(pitch) not in (float,int) or not -.95<=pitch<=.95: break
            players[i]['pitch']=pitch
            players[i]['ads']=players[i]['armed'] and len(selection)>3 and selection[3] is True
            players[i]['sprint']=not players[i]['ads'] and len(selection)>1 and bool(selection[1])
            if selection:
                k=selection[0]
                if type(k)!=int or not 0<=k<len(weapons): break
            if not all(type(x) in (int,float) and -100000<x<100000 for x in (f,r,a)): break
            p=players[i]
            if p['hp']:
                fire=fire and p['armed']
                if fire: cancel_heal(p)
                if fire and not p['fire'] and not p['reload'] and not p['move'] and not intermission:
                    p['pending']=time.monotonic()+.14
                p.update(f=f,r=r,a=a,fire=bool(fire))
    except (ValueError,TypeError,OSError): pass
    finally:
        writer=ws.get('writer')
        if writer and not writer.done():
            writer.cancel()
            await asyncio.gather(writer,return_exceptions=True)
        clients.pop(i,None)
        players.pop(i,None)
        if not clients:
            players.clear()
            routes.clear()
            fill_enabled=False
            control=False
            new_round()
        elif fill_enabled: fill_slots()
        elif len(clients)==1:
            add(0,'Training bot')
            new_round()
        elif len({p['team'] for p in players.values()})==1:
            list(players.values())[-1]['team']^=1
            new_round()
    return ws

async def home(req): return web.FileResponse('index.html')
async def info(req): return web.json_response([len(clients),addresses,[p['skin'] for i,p in players.items() if i>0],len(arena),fill_enabled,control])
async def loop(app):
    task=asyncio.create_task(tick(app))
    yield
    task.cancel()
    await asyncio.gather(task,return_exceptions=True)

app=web.Application()
app.cleanup_ctx.append(loop)
app.router.add_static('/assets/', 'assets')
app.add_routes([web.get('/',home),web.get('/info',info),web.get('/play',connect)])
if __name__=='__main__':
    import sys
    if '--crossdock' not in sys.argv: arena=harbor_map()
    for ip in addresses: print(f'Join at http://{ip}:8082')
    web.run_app(app,host='0.0.0.0',port=8082)

