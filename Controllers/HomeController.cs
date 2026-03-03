using Microsoft.AspNetCore.Mvc;

namespace Memory_Game.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}