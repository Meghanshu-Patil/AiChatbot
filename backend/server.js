import "dotenv/config";
import app from "./src/app.js";
import {generateContent} from "./src/service/geminiService.js";
import{createServer} from "http";
import { Server } from "socket.io";

const httpServer = createServer(app);

const io = new Server(httpServer,{
    cors:{
        origin:"http://localhost:5173",
        
    }
})

const chats = [];

io.on("connection",(socket)=>{
    console.log("A user connected");

    socket.on("disconnect",()=>{
        console.log("A user disconnected");
    })

    socket.on("message", async (message) => {
        try {
            
            chats.push({role :"user", parts:[{text:message}]});
            const reply = await generateContent(chats);

            socket.emit("reply",reply);

            chats.push({role :"model", parts:[{text:reply}]});

            console.log("Reply", reply);
        } catch (error) {
            console.error("Error generating content:", error);
        }
    });

    
})

httpServer.listen(4000, ()=>{
    console.log("Server started on port 4000");
});
