import { Router } from "express";
import { UserController } from "./controllers/usuarios.controller";
import { verificarToken } from "./middlewares/auth.middlewares";
import { AuthController } from "./controllers/auth.controller";
import { AutoController } from "./controllers/auto.controller";
import { createUploader } from "./middlewares/upload";
import { DocumentoController } from "./controllers/documento.controller";
import { ImagenAutoController } from "./controllers/imagenAuto.controller";
import { ReservaController } from "./controllers/reserva.controller";
import { SolicitudCompraController } from "./controllers/solicitudCompra.controller";
import { VentaController } from "./controllers/venta.controller";

export class AppRoutes {
    static get routes(): Router {
        const router = Router();
        
        const authController = new AuthController();
        router.post("/login", (request, response) =>
          authController.login(request, response)
        );
        router.get("/auth", verificarToken, (request, response) =>
          authController.checkAuthStatus(request, response)
        );
        

        const userController = new UserController()
        router.get("/getUsers",verificarToken,(request,response) => 
          userController.getUsers(request,response)
        );
        // clientes se registran libremente
        router.post("/register", (request, response) => 
          userController.addUsers(request, response)
        );
        //administradores autenticados pueden crear otros usuarios
        router.post("/addUsers",verificarToken,(request,response) =>
          userController.addUsers(request,response)
        );
        router.put("/updateUsers/:id",(request,response) => 
          userController.updateUser(request,response)
        );
        router.delete("/deleteUsers/:id",(request,response) => 
          userController.deleteUser(request,response)
        );
        router.get("/usuario-actual", verificarToken, (req, res) =>
          userController.getUsuarioActual(req, res)
        );


        const autoController  = new AutoController();
        const uploadImageAutos = createUploader("autos");
        router.post("/publicar-auto", verificarToken, uploadImageAutos.array("imagenes", 10),(request,response) => 
          autoController.publicarAuto(request,response)
        );
        router.get("/get-autos-publicados", (request,response) => 
          autoController.getAutosPublicados(request,response)
        );
        router.get("/get-mis-autos-publicados", verificarToken, (req, res) =>
          autoController.getMisAutosPublicados(req, res)
        );
        router.put("/update-auto/:autoId", verificarToken, (req, res) =>
          autoController.updateAuto(req, res)
        );
        router.delete("/delete-auto/:autoId", verificarToken, (req, res) =>
          autoController.deleteAuto(req, res)
        );

        //obtener auto por id, para el comprador
        router.get("/getAutoId/:autoId", verificarToken, (request,response) => 
          autoController.getAutoById(request,response)
        );



        const imagenAutoController = new ImagenAutoController();
        router.post("/add-imagenes/:autoId",verificarToken,uploadImageAutos.array("imagenes", 10),(request,response) => 
          imagenAutoController.addImagen(request,response)
        );
        router.get("/get-imagenes/:autoId", (request,response) =>
          imagenAutoController.getImagenes(request,response)
        );
        router.delete("/delete-imagen/:imagenId", verificarToken, (req, res) =>
          imagenAutoController.deleteImagen(req, res)
        );



        
        const documentoController  = new DocumentoController();
        router.post("/add-document/:autoId",verificarToken,(request,response) => 
          documentoController.registrarDocumento(request,response)
        );
        router.get("/get-document/:autoId", verificarToken, (req, res) =>
          documentoController.getDocumentosPorAuto(req, res)
        );
        router.put("/update-document/:docId", verificarToken, (req, res) =>
          documentoController.updateDocumento(req, res)
        );



        const reservaController = new ReservaController();
        router.post("/add-reserva/:autoId", verificarToken, (req, res) =>
          reservaController.registrarReserva(req, res)
        );
        router.get("/get-reservas", verificarToken, (req, res) =>
          reservaController.getReservasPorCliente(req, res)
        );
        router.put("/cancel-reserva/:reservaId", verificarToken, (req, res) =>
          reservaController.cancelarReserva(req, res)
        );



        const solicitudCompraController = new SolicitudCompraController();
        router.post("/solicitud/:autoId", verificarToken, (req, res) =>
          solicitudCompraController.crearSolicitud(req, res)
        );
        router.get("/solicitudes-recibidas", verificarToken, (req, res) =>
          solicitudCompraController.getSolicitudesRecibidas(req, res)
        );
        router.get("/solicitudes-enviadas", verificarToken, (req, res) =>
          solicitudCompraController.getSolicitudesEnviadas(req, res)
        );
        router.put("/solicitud/:solicitudId/aceptar", verificarToken, (req, res) =>
          solicitudCompraController.aceptarSolicitud(req, res)
        );
        router.put("/solicitud/:solicitudId/rechazar", verificarToken, (req, res) =>
          solicitudCompraController.rechazarSolicitud(req, res)
        );
        //comprador cancela la solicitud
        router.put("/solicitud/:solicitudId/cancelar", verificarToken, (req, res) =>
          solicitudCompraController.cancelarSolicitudComprador(req, res)
        );



        const ventaController = new VentaController();
        router.get("/mis-compras", verificarToken, (req, res) =>
          ventaController.getMisCompras(req, res)
        );
        router.get("/mis-ventas", verificarToken, (req, res) =>
          ventaController.getMisVentas(req, res)
        );
        router.get("/todas-ventas", verificarToken, (req, res) =>
            ventaController.getTodasVentas(req, res)
        );


        return router;    
    }
}