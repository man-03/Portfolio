package portfolio.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name="admin_activity")
public class AdminActivity {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long id;
	
	@Column(name="activity_description")
	private String activityDescription;

	@JdbcTypeCode(SqlTypes.JSON)
	@Column(name = "media_asset_ids", columnDefinition = "jsonb", nullable = false)
	private List<Long> mediaAssetIds = new ArrayList<>();

	@ManyToOne(optional = false)
	@JoinColumn(name = "admin_profile_id", nullable = false)
	private Admin admin;
	
	public AdminActivity() {
		
	}
	
	public AdminActivity(Long id, String activityDescription, List<Long> mediaAssetIds, Admin admin) {
			this.id = id;
			this.activityDescription = activityDescription;
			this.mediaAssetIds = mediaAssetIds != null ? mediaAssetIds : new ArrayList<>();
			this.admin = admin;
		}
	
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	
	public String getActivityDescription() {
		return activityDescription;
	}
	public void setActivityDescription(String activityDescription) {
		this.activityDescription = activityDescription;
	}
	
	public List<Long> getMediaAssetIds() {
		return mediaAssetIds;
	}
	public void setMediaAssetIds(List<Long> mediaAssetIds) {
		this.mediaAssetIds = mediaAssetIds != null ? mediaAssetIds : new ArrayList<>();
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
		if(!(o instanceof AdminActivity)) return false;
		AdminActivity activity = (AdminActivity) o;
		return Objects.equals(id, activity.id);
	}
	
	@Override
	public int hashCode() {
		return Objects.hash(id);
	}
	
	@Override
	public String toString() {
		return "AdminActivity [id=" + id +
				", activityDescription=" + activityDescription +
				", mediaAssetIds=" + mediaAssetIds +
				", admin=" + admin + "]";
	}
}
