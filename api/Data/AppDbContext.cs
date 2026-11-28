using api.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options): IdentityDbContext<AppUser>(options)
{
    public DbSet<Errand> Errands => Set<Errand>(); 
    public DbSet<Interest> Interests => Set<Interest>();
    public DbSet<Notification> Notifications => Set<Notification>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        //Errand name must be max 200 characters
        builder.Entity<Errand>().Property(e => e.Title).HasMaxLength(200);
        //Owner 1 <--> * Errand, OwnerId is foreignKey, Cascade delete
        builder.Entity<Errand>()
            .HasOne(e => e.Owner).WithMany()
            .HasForeignKey(e => e.OwnerId)
            .OnDelete(DeleteBehavior.Cascade);

        //Errand 1 <--> * Interest, ErrandId is foreignKey, Cascade delete
        builder.Entity<Interest>()
            .HasOne(i => i.Errand).WithMany(e => e.Interests)
            .HasForeignKey(i => i.ErrandId)
            .OnDelete(DeleteBehavior.Cascade);
        //Owner 1 <--> * Interest, OwnerId is foreignKey, Cascade delete
        builder.Entity<Interest>()
            .HasOne(i => i.Owner).WithMany()
            .HasForeignKey(i => i.OwnerId)
            .OnDelete(DeleteBehavior.Cascade);

        //Errand 1 <--> * Notification, ErrandId is foreignKey, Cascade delete
        builder.Entity<Notification>()
            .HasOne(n => n.Errand).WithMany()
            .HasForeignKey(n => n.ErrandId)
            .OnDelete(DeleteBehavior.Cascade);
        //(AppUser) Recipient 1 <--> * Notification, RecipientId is foreignKey, Cascade delete
        builder.Entity<Notification>()
            .HasOne(n => n.Recipient).WithMany()
            .HasForeignKey(n => n.RecipientId)
            .OnDelete(DeleteBehavior.Cascade);
        
        
    }
}
