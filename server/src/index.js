import express from 'express';
import http from 'http';
import {Server} from 'socket.io';
import cors from 'cors';
import { connectSocketHandler } from './socketHandler.js';
 
import 'dotenv/config';

const config = {
  port: Number(process.env.PORT) || 4000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  groqApiKey: process.env.GROQ_API_KEY || '',
  model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  questionTimeSec: Number(process.env.QUESTION_TIME_SEC) || 20,
  revealDelayMs: Number(process.env.REVEAL_DELAY_MS) || 6000
};


const app = express();
app.use(
    cors({
        orgin:config.clientUrl
    })
);

app.use(express.json());

const server = http.createServer(app);
const io = new Server(server,{
    cors:{
        // origin:"*",
        origin:config.clientUrl,
        methods:['GET','POST']
    }
});

connectSocketHandler(io);

server.listen(config.port,
    ()=>{
        console.log("Quickz is running on port ",config.port);
        if(!config.groqApiKey)
        {
            console.log("GROQ API KEY is not working");
        }
    }
)