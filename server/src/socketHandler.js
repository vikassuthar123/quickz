

const config = {
  port: Number(process.env.PORT) || 4000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  groqApiKey: process.env.GROQ_API_KEY || '',
  model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  questionTimeSec: Number(process.env.QUESTION_TIME_SEC) || 20,
  revealDelayMs: Number(process.env.REVEAL_DELAY_MS) || 6000
};


export function connectSocketHandler(io)
{
    io.on('connection', (socket) => {
        socket.emit('quiz:options',{topic:TOPIC_OPTIONS,difficulties:DIFFICULTY_OPTIONS})

        socket.on("host:create", ({name,setting}, ack)=> {
            const room  = createRoom({hostSocketId:socket.id, hostName:name, settings:setting || {} });

            socket.join(room.code);
            ack?.({ok:true, code:room.code});

             io.to(room.code).emit('room:update', snapshot(room));

        });


        socket.on("player:join", ({code,name}, ack)=> {
            const {room, error} = joinRoom({code, socketId:socket.id,name});
            if(error)
            {
                ack?.({ok:false, error});
                return;
            }

            socket.join(room.code);
            ack?.({ok:true, code:room.code});
             io.to(room.code).emit('room:update', snapshot(room));


        });

        socket.on('host:start', async ({code}, ack) => {
            const {room, error} = await startGame({
                code, 
                requesterId:socket.id
            });

            if(error)
            {
                ack?.({ok:false, error});
                return;
            }
             io.to(room.code).emit('room:update', snapshot(room));

             ack?.({ok:true});
             nextQuestion(io,room);
        })



    })



}