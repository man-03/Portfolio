package portfolio.model;

import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name="admin_link")
public class AdminLink {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(name="platform_logo_asset_id")
	private Long platformLogoAssetId;
	
	@Column(name="url")
	private String url;

    @ManyToOne(optional = false)
    @JoinColumn(name = "admin_profile_id", nullable = false)
    private Admin admin;
	
	public AdminLink() {
		
	}
	
	public AdminLink(Long id, Long platformLogoAssetId, String url) {
		this.id = id;
		this.platformLogoAssetId = platformLogoAssetId;
		this.url = url;
	}
	
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	
	public Long getPlatformLogoAssetId() {
		return platformLogoAssetId;
	}
	public void setPlatformLogoAssetId(Long platformLogoAssetId) {
		this.platformLogoAssetId = platformLogoAssetId;
	}
	
	public String getUrl() {
		return url;
	}
	public void setUrl(String url) {
		this.url = url;
	}
	
	public Admin getAdmin() {
		return admin;
	}
	public void setAdmin(Admin admin) {
		this.admin = admin;
	}
	
	@Override
	public boolean equals(Object o) {
		if(this == o) return true;
		if(!(o instanceof AdminLink)) return false;
		AdminLink link = (AdminLink) o;
		return Objects.equals(id, link.id);
	}
	
	@Override
	public int hashCode() {
		return Objects.hash(id);
	}
	
	@Override
	public String toString() {
		return "AdminLink [id = " + id +
				", platformLogoAssetId=" + platformLogoAssetId +
				", url=" + url +
				", Admin=" + admin + "]";
	}
}
